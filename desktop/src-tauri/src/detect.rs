//! Détection des appels (chaque seconde) et niveau du son (toutes les 90 ms), d'après la boucle de
//! l'app de bureau de Sordulo OS (`monitor.rs`), réduite à ce dont PDS OS a besoin.
//!
//! - Une app d'appel prend le micro (Zoom, Teams, WhatsApp, FaceTime…) : la carte propose d'enregistrer.
//! - Un navigateur prend le micro : seulement s'il a un onglet d'appel (« Meet – abc-defg-hij », lu par
//!   AppleScript) ou s'il joue du son sur deux mesures (la voix des autres, pas le « bip » d'une dictée).
//! - L'app lâche le micro pendant l'enregistrement : la carte demande s'il faut arrêter.
//! - Une app de plus prend le micro (un Meet pendant que Discord le tient) : on regarde de nouveau.
//! - Fermée par la croix (`recorder_dismiss`) : plus de proposition jusqu'à ce que le micro se libère.

use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;
use std::time::{Duration, Instant};

use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager};

use crate::call_apps::{self, BrowserSignal, CallApp};
use crate::events::{EVENT_CALL_DETECTED, EVENT_CALL_ENDED, EVENT_LEVEL, WINDOW_RECORDER};
use crate::platform;
use crate::recording::CallRecording;
use crate::windows;

const POLL: Duration = Duration::from_secs(1);
const LEVEL_TICK: Duration = Duration::from_millis(90);
/// Mesures avec du son avant de proposer pour un navigateur.
const SOUND_HITS_NEEDED: u32 = 2;
/// Niveau (dBFS) en dessous duquel l'onde reste à plat, et au-dessus duquel elle est au maximum.
const LEVEL_FLOOR_DB: f32 = -55.0;
const LEVEL_CEIL_DB: f32 = -12.0;

/// Proposition écartée par la croix, jusqu'à la fin de l'appel.
pub static DISMISSED: AtomicBool = AtomicBool::new(false);

#[derive(Clone, Serialize)]
struct Detected {
    service: Option<&'static str>,
}

pub fn spawn(app: AppHandle) {
    let loop_app = app.clone();
    let spawned = thread::Builder::new()
        .name("pds-detection".into())
        .spawn(move || run(&loop_app));
    if let Err(e) = spawned {
        log::error!("boucle de détection impossible : {e}");
    }
    let spawned = thread::Builder::new()
        .name("pds-niveau".into())
        .spawn(move || levels(&app));
    if let Err(e) = spawned {
        log::error!("niveau du son impossible : {e}");
    }
}

fn run(app: &AppHandle) {
    let mut was_active = false;
    let mut previous: Vec<String> = Vec::new();
    let mut pending = false;
    let mut sound_hits = 0;
    loop {
        let apps: Vec<_> = platform::mic_apps()
            .into_iter()
            .filter(|a| call_apps::classify(&a.id).is_some())
            .collect();
        let active = !apps.is_empty();
        let recording = app.state::<CallRecording>().is_recording();

        // Une app de plus au micro (un Meet ouvert pendant que Discord le tient déjà) : on regarde de nouveau.
        let newcomers: Vec<_> = apps.iter().filter(|a| !previous.contains(&a.id)).collect();
        if !newcomers.is_empty() {
            log::info!(
                "micro pris par : {}",
                newcomers.iter().map(|a| a.display_name.as_str()).collect::<Vec<_>>().join(", ")
            );
            pending = !recording && !DISMISSED.load(Ordering::Relaxed);
            sound_hits = 0;
        }
        previous = apps.iter().map(|a| a.id.clone()).collect();
        if !active && was_active {
            log::info!("micro libéré");
            pending = false;
            DISMISSED.store(false, Ordering::Relaxed);
            if recording {
                let _ = app.emit(EVENT_CALL_ENDED, ());
                windows::show_floating(app, WINDOW_RECORDER);
            }
        }
        was_active = active;

        if pending && (recording || DISMISSED.load(Ordering::Relaxed)) {
            pending = false;
        }
        if pending {
            // Titres des onglets des seuls navigateurs qui tiennent le micro.
            let titles: Vec<String> = apps
                .iter()
                .filter(|a| call_apps::classify(&a.id) == Some(CallApp::Browser))
                .flat_map(|a| platform::browser_page_titles(&call_apps::short_name(&a.id)))
                .collect();
            if confirmed(&apps, &titles, &mut sound_hits) {
                pending = false;
                let service = apps
                    .iter()
                    .find_map(|a| call_apps::recognize_service(&a.id, &titles))
                    .map(|s| s.display_name());
                log::info!("appel détecté ({})", service.unwrap_or("service inconnu"));
                let _ = app.emit(EVENT_CALL_DETECTED, Detected { service });
                windows::show_floating(app, WINDOW_RECORDER);
            }
        }
        thread::sleep(POLL);
    }
}

/// Faut-il proposer maintenant ? App d'appel ou onglet d'appel : oui ; son du navigateur : deux mesures.
fn confirmed(apps: &[platform::MicApp], titles: &[String], sound_hits: &mut u32) -> bool {
    if apps
        .iter()
        .any(|a| call_apps::classify(&a.id) == Some(CallApp::Dedicated))
    {
        return true;
    }
    let playing = platform::processes_playing_audio();
    let signals: Vec<_> = apps
        .iter()
        .filter_map(|a| call_apps::browser_signal(&a.id, &playing, titles))
        .collect();
    if signals.contains(&BrowserSignal::Title) {
        return true;
    }
    if signals.contains(&BrowserSignal::Sound) {
        *sound_hits += 1;
        return *sound_hits >= SOUND_HITS_NEEDED;
    }
    false
}

/// Niveau RMS linéaire → 0..1 pour l'onde : -55 dBFS et moins → 0, -12 dBFS et plus → 1, en douceur.
fn display_level(rms: f32) -> f32 {
    if !rms.is_finite() || rms <= 1e-6 {
        return 0.0;
    }
    let db = 20.0 * rms.log10();
    let t = ((db - LEVEL_FLOOR_DB) / (LEVEL_CEIL_DB - LEVEL_FLOOR_DB)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

#[derive(Clone, Copy, Serialize)]
struct Level {
    level: f32,
}

/// Niveau de l'enregistrement en cours (appel ou dictée), vers les fenêtres flottantes.
fn levels(app: &AppHandle) {
    let mut last = Instant::now();
    loop {
        thread::sleep(LEVEL_TICK);
        let Some(raw) = platform::recording_level() else {
            continue;
        };
        let level = display_level(raw);
        crate::dictation::observe_level(level);
        if last.elapsed() >= LEVEL_TICK {
            last = Instant::now();
            let _ = app.emit(EVENT_LEVEL, Level { level });
        }
    }
}

#[cfg(test)]
mod tests {
    use super::display_level;

    #[test]
    fn display_level_scale() {
        assert_eq!(display_level(0.0), 0.0);
        assert_eq!(display_level(f32::NAN), 0.0);
        assert!(display_level(0.001) < 0.05);
        assert!(display_level(0.5) > 0.99);
    }
}
