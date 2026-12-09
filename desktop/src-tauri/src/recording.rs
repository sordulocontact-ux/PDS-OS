//! Enregistrement d'un appel : micro + son de l'ordinateur, en MP3 écrit au fil de l'eau dans le cache
//! de l'app. La carte (`/desktop/recorder`) lit les nouveaux octets toutes les 2 s (`recording_read`) et
//! les envoie à PDS OS par parties de 20 s, comme l'enregistreur du navigateur : un plantage de l'app ne
//! perd que ce qui n'était pas encore envoyé.

use std::fs::{self, File};
use std::io::{Read, Seek, SeekFrom};
use std::path::PathBuf;
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

use serde::Serialize;
use tauri::ipc::Response;
use tauri::{AppHandle, Manager, State};

use crate::dictation::Dictation;
use crate::platform::{self, Recorder};

#[derive(Default)]
pub struct CallRecording(Mutex<Inner>);

#[derive(Default)]
struct Inner {
    recorder: Option<Box<dyn Recorder>>,
    /// Le fichier de l'enregistrement en cours ou du dernier, lisible après l'arrêt.
    path: Option<PathBuf>,
    /// Durée enregistrée, figée à l'arrêt.
    stopped_secs: Option<f64>,
}

impl CallRecording {
    pub fn is_recording(&self) -> bool {
        self.0
            .lock()
            .map(|inner| inner.recorder.is_some())
            .unwrap_or(false)
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Status {
    elapsed_ms: u64,
    bytes: u64,
}

fn error(context: &str, e: impl std::fmt::Display) -> String {
    log::error!("{context} : {e}");
    format!("{context} : {e}")
}

#[tauri::command]
pub async fn recording_start(
    app: AppHandle,
    state: State<'_, CallRecording>,
    dictation: State<'_, Dictation>,
) -> Result<(), String> {
    if dictation.is_active() {
        return Err("Une dictée est en cours".into());
    }
    let mut inner = state.0.lock().map_err(|e| error("état", e))?;
    if inner.recorder.is_some() {
        return Ok(());
    }
    let dir = app
        .path()
        .app_cache_dir()
        .map_err(|e| error("dossier de cache", e))?
        .join("recordings");
    fs::create_dir_all(&dir).map_err(|e| error("dossier des enregistrements", e))?;
    // Le fichier précédent a été lu jusqu'au bout et envoyé : il ne sert plus.
    if let Some(previous) = inner.path.take() {
        let _ = fs::remove_file(previous);
    }
    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or_default();
    let path = dir.join(format!("appel-{stamp}.mp3"));
    let mut recorder = platform::recorder();
    recorder
        .start(&path)
        .map_err(|e| error("démarrage de l'enregistrement", format!("{e:#}")))?;
    inner.recorder = Some(recorder);
    inner.path = Some(path);
    inner.stopped_secs = None;
    Ok(())
}

#[tauri::command]
pub fn recording_status(state: State<'_, CallRecording>) -> Result<Status, String> {
    let inner = state.0.lock().map_err(|e| error("état", e))?;
    let secs = match &inner.recorder {
        Some(recorder) => recorder.elapsed_secs(),
        None => inner.stopped_secs.unwrap_or(0.0),
    };
    let bytes = inner
        .path
        .as_ref()
        .and_then(|p| fs::metadata(p).ok())
        .map_or(0, |m| m.len());
    Ok(Status {
        elapsed_ms: (secs * 1000.0) as u64,
        bytes,
    })
}

/// Pause ou reprise de la pastille : ce qui est capté pendant une pause n'est pas enregistré.
#[tauri::command]
pub fn recording_pause(state: State<'_, CallRecording>, paused: bool) -> Result<(), String> {
    let mut inner = state.0.lock().map_err(|e| error("état", e))?;
    let recorder = inner.recorder.as_mut().ok_or("Aucun enregistrement")?;
    recorder.set_paused(paused);
    Ok(())
}

/// Les octets du fichier à partir de `offset` (ce que la carte n'a pas encore envoyé).
#[tauri::command]
pub async fn recording_read(
    state: State<'_, CallRecording>,
    offset: u64,
) -> Result<Response, String> {
    let path = state
        .0
        .lock()
        .map_err(|e| error("état", e))?
        .path
        .clone()
        .ok_or("Aucun enregistrement")?;
    let mut file = File::open(&path).map_err(|e| error("lecture de l'enregistrement", e))?;
    file.seek(SeekFrom::Start(offset))
        .map_err(|e| error("lecture de l'enregistrement", e))?;
    let mut bytes = Vec::new();
    file.read_to_end(&mut bytes)
        .map_err(|e| error("lecture de l'enregistrement", e))?;
    Ok(Response::new(bytes))
}

/// Arrête et termine le fichier ; ses derniers octets restent lisibles par `recording_read`.
#[tauri::command]
pub async fn recording_stop(state: State<'_, CallRecording>) -> Result<(), String> {
    let mut inner = state.0.lock().map_err(|e| error("état", e))?;
    let Some(mut recorder) = inner.recorder.take() else {
        return Ok(());
    };
    let info = recorder
        .stop()
        .map_err(|e| error("arrêt de l'enregistrement", format!("{e:#}")))?;
    inner.stopped_secs = Some(info.duration_secs);
    Ok(())
}
