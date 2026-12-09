//! Dictée par raccourci global, comme Wispr Flow : maintenir ⌥ Espace et parler, relâcher pour que le
//! texte s'écrive là où est le curseur, dans n'importe quelle app. Un appui bref passe en mains libres :
//! on parle, puis un nouvel appui termine. Échap annule. Deux minutes au plus (`MAX_DICTATION_SECONDS`
//! de PDS OS).
//!
//! Le micro seul est enregistré en MP3 ; la pastille (`/desktop/dictation`) récupère l'audio
//! (`dictation_audio`), l'envoie à `/api/voice/transcribe` (la dictée de PDS OS, avec la session de
//! l'utilisateur) puis demande de taper le texte (`dictation_insert`).
//!
//! Tout se passe sur un thread dédié, dans l'ordre des appuis : le thread principal n'attend jamais le
//! démarrage du micro.

use std::fs;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::mpsc::{self, Sender};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use serde::Serialize;
use tauri::ipc::Response;
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

use crate::events::{EVENT_DICTATION, WINDOW_DICTATION};
use crate::platform::{self, paste, Recorder};
use crate::recording::CallRecording;
use crate::windows;

/// Au-delà, l'appui est un maintien (on parle tant qu'on tient) ; en deçà, un appui bref (mains libres).
const HOLD: Duration = Duration::from_millis(350);
/// Durée maximale d'une dictée (`MAX_DICTATION_SECONDS`, `lib/voice/constants.ts`).
const MAX: Duration = Duration::from_secs(120);
/// Niveau d'affichage (0..1, voir `detect::display_level`) au-dessus duquel on a entendu une voix.
/// En dessous pendant toute la dictée, rien n'est envoyé : Whisper inventerait un texte.
const HEARD_LEVEL: f32 = 0.3;

/// Raccourcis essayés dans l'ordre (le premier peut être pris par une autre app, Raycast par exemple).
const SHORTCUTS: &[(Modifiers, &str)] = &[
    (Modifiers::ALT, "⌥ Espace"),
    (Modifiers::CONTROL.union(Modifiers::ALT), "⌃⌥ Espace"),
];

/// Plus fort niveau entendu pendant la dictée en cours.
static PEAK: AtomicU32 = AtomicU32::new(0);
static LISTENING: AtomicBool = AtomicBool::new(false);

enum Msg {
    Pressed,
    Released,
    Cancel,
    Timeout(u64),
    Hidden,
}

pub struct Dictation {
    tx: Mutex<Sender<Msg>>,
    shared: Arc<Shared>,
    /// Le raccourci retenu, pour le menu (« ⌥ Espace »).
    pub label: Mutex<Option<&'static str>>,
}

#[derive(Default)]
struct Shared {
    active: AtomicBool,
    audio: Mutex<Option<Vec<u8>>>,
}

impl Dictation {
    pub fn is_active(&self) -> bool {
        self.shared.active.load(Ordering::Relaxed)
    }

    fn send(&self, msg: Msg) {
        if let Ok(tx) = self.tx.lock() {
            let _ = tx.send(msg);
        }
    }
}

#[derive(Clone, Serialize)]
struct StateEvent {
    state: &'static str,
}

/// Appelé par le fil du niveau sonore : retient le plus fort niveau de la dictée en cours.
pub fn observe_level(level: f32) {
    if !LISTENING.load(Ordering::Relaxed) {
        return;
    }
    let peak = f32::from_bits(PEAK.load(Ordering::Relaxed));
    if level > peak {
        PEAK.store(level.to_bits(), Ordering::Relaxed);
    }
}

fn escape() -> Shortcut {
    Shortcut::new(None, Code::Escape)
}

/// Le plugin de raccourcis, branché sur la dictée.
pub fn shortcut_plugin() -> tauri::plugin::TauriPlugin<tauri::Wry> {
    tauri_plugin_global_shortcut::Builder::new()
        .with_handler(|app, shortcut, event| {
            let Some(dictation) = app.try_state::<Dictation>() else {
                return;
            };
            if shortcut == &escape() {
                if event.state() == ShortcutState::Pressed {
                    dictation.send(Msg::Cancel);
                }
                return;
            }
            dictation.send(match event.state() {
                ShortcutState::Pressed => Msg::Pressed,
                ShortcutState::Released => Msg::Released,
            });
        })
        .build()
}

/// Crée l'état de la dictée, son thread, et enregistre le premier raccourci libre.
pub fn setup(app: &AppHandle) -> Dictation {
    let (tx, rx) = mpsc::channel::<Msg>();
    let shared = Arc::new(Shared::default());
    let worker = Worker {
        app: app.clone(),
        shared: shared.clone(),
        tx: tx.clone(),
        recorder: None,
        path: None,
        session: 0,
        phase: Phase::Idle,
    };
    let spawned = thread::Builder::new()
        .name("pds-dictee".into())
        .spawn(move || worker.run(rx));
    if let Err(e) = spawned {
        log::error!("thread de la dictée impossible : {e}");
    }

    let mut label = None;
    for (modifiers, name) in SHORTCUTS {
        match app
            .global_shortcut()
            .register(Shortcut::new(Some(*modifiers), Code::Space))
        {
            Ok(()) => {
                log::info!("dictée : raccourci {name}");
                label = Some(*name);
                break;
            }
            Err(e) => log::warn!("dictée : raccourci {name} indisponible ({e})"),
        }
    }
    Dictation {
        tx: Mutex::new(tx),
        shared,
        label: Mutex::new(label),
    }
}

#[derive(Clone, Copy)]
enum Phase {
    Idle,
    Holding(Instant),
    HandsFree,
    Transcribing,
}

struct Worker {
    app: AppHandle,
    shared: Arc<Shared>,
    tx: Sender<Msg>,
    recorder: Option<Box<dyn Recorder>>,
    path: Option<PathBuf>,
    session: u64,
    phase: Phase,
}

impl Worker {
    fn run(mut self, rx: mpsc::Receiver<Msg>) {
        for msg in rx {
            match (msg, self.phase) {
                (Msg::Pressed, Phase::Idle) => self.start(),
                (Msg::Released, Phase::Holding(since)) => {
                    if since.elapsed() >= HOLD {
                        self.finish();
                    } else {
                        self.phase = Phase::HandsFree;
                    }
                }
                (Msg::Pressed, Phase::HandsFree) => self.finish(),
                (Msg::Timeout(session), Phase::Holding(_) | Phase::HandsFree)
                    if session == self.session =>
                {
                    self.finish()
                }
                (Msg::Cancel, Phase::Holding(_) | Phase::HandsFree) => {
                    self.stop_recorder();
                    self.done();
                }
                (Msg::Hidden, Phase::Transcribing) => self.done(),
                _ => {}
            }
        }
    }

    fn start(&mut self) {
        if self.app.state::<CallRecording>().is_recording() {
            log::info!("dictée ignorée : un appel est en cours d'enregistrement");
            return;
        }
        let Ok(dir) = self.app.path().app_cache_dir() else {
            return;
        };
        let _ = fs::create_dir_all(&dir);
        let path = dir.join("dictee.mp3");
        let mut recorder = platform::recorder();
        if let Err(e) = recorder.start_mic(&path) {
            log::error!("dictée : micro indisponible : {e:#}");
            return;
        }
        PEAK.store(0f32.to_bits(), Ordering::Relaxed);
        LISTENING.store(true, Ordering::Relaxed);
        self.recorder = Some(recorder);
        self.path = Some(path);
        self.session += 1;
        self.phase = Phase::Holding(Instant::now());
        self.shared.active.store(true, Ordering::Relaxed);
        if let Err(e) = self.app.global_shortcut().register(escape()) {
            log::debug!("dictée : Échap non disponible ({e})");
        }
        let _ = self.app.emit(EVENT_DICTATION, StateEvent { state: "listening" });
        windows::show_floating(&self.app, WINDOW_DICTATION);

        let (tx, session) = (self.tx.clone(), self.session);
        thread::spawn(move || {
            thread::sleep(MAX);
            let _ = tx.send(Msg::Timeout(session));
        });
    }

    fn stop_recorder(&mut self) -> Option<Vec<u8>> {
        LISTENING.store(false, Ordering::Relaxed);
        let _ = self.app.global_shortcut().unregister(escape());
        let mut recorder = self.recorder.take()?;
        if let Err(e) = recorder.stop() {
            log::warn!("dictée : arrêt du micro : {e:#}");
        }
        fs::read(self.path.as_ref()?).ok()
    }

    /// Fin de la dictée : l'audio attend la pastille, qui le transcrit.
    fn finish(&mut self) {
        let bytes = self.stop_recorder().unwrap_or_default();
        let heard = f32::from_bits(PEAK.load(Ordering::Relaxed)) >= HEARD_LEVEL;
        if let Ok(mut audio) = self.shared.audio.lock() {
            *audio = Some(if heard { bytes } else { Vec::new() });
        }
        self.phase = Phase::Transcribing;
        let _ = self
            .app
            .emit(EVENT_DICTATION, StateEvent { state: "transcribing" });
    }

    fn done(&mut self) {
        self.phase = Phase::Idle;
        self.shared.active.store(false, Ordering::Relaxed);
        windows::hide(&self.app, WINDOW_DICTATION);
    }
}

/// L'audio de la dernière dictée (vide si rien n'a été entendu), une seule fois.
#[tauri::command]
pub fn dictation_audio(state: State<'_, Dictation>) -> Response {
    let audio = state
        .shared
        .audio
        .lock()
        .ok()
        .and_then(|mut audio| audio.take())
        .unwrap_or_default();
    Response::new(audio)
}

/// Tape le texte dans l'app au premier plan (ou le laisse dans le presse-papiers).
#[tauri::command]
pub async fn dictation_insert(text: String) -> Result<paste::Outcome, String> {
    let text = text.trim().to_owned();
    tauri::async_runtime::spawn_blocking(move || paste::insert(&text))
        .await
        .map_err(|e| e.to_string())?
        .map_err(|e| format!("{e:#}"))
}

/// La pastille a fini (texte tapé, ou message affiché) : elle se cache.
#[tauri::command]
pub fn dictation_hide(app: AppHandle, state: State<'_, Dictation>) {
    state.send(Msg::Hidden);
    windows::hide(&app, WINDOW_DICTATION);
}
