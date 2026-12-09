//! Fonctions « système » de l'app Mac de PDS OS.
//!
//! Reprises de l'app de bureau de Sordulo OS (dépôt `sordulo-OS-APP`, `src-tauri/src/platform/`), qui
//! les fait tourner en production sur Mac :
//! - `audio.rs` : apps qui utilisent le micro ou jouent du son (processus Core Audio, macOS 14+, sans
//!   autorisation) ;
//! - `pages.rs` : titres des onglets des navigateurs (AppleScript), pour reconnaître Google Meet ;
//! - `capture.rs` : capture du micro et du son de l'ordinateur (« process tap » Core Audio, macOS 14.2+) ;
//! - `dsp.rs`, `timeline.rs`, `mixer.rs`, `encoder.rs`, `recorder.rs` : ligne de temps, mix, MP3 mono
//!   16 kHz 32 kb/s, orchestration. `recorder.rs` gagne `start_mic` (dictée : micro seul).
//!
//! Propre à PDS OS : `paste.rs` (taper le texte d'une dictée là où est le curseur).

mod audio;
mod capture;
mod dsp;
mod encoder;
mod mixer;
mod pages;
pub mod paste;
mod recorder;
mod timeline;

use std::path::{Path, PathBuf};

pub use pages::browser_page_titles;

/// Une application qui utilise le micro en ce moment.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MicApp {
    /// Bundle id.
    pub id: String,
    /// Nom lisible.
    pub display_name: String,
}

/// Résultat d'un enregistrement terminé.
#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RecordingInfo {
    pub path: PathBuf,
    pub duration_secs: f64,
    pub size_bytes: u64,
    pub mime_type: String,
}

/// Enregistreur : MP3 mono 16 kHz ~32 kb/s (≈ 15 Mo par heure), écrit au fil de l'eau.
pub trait Recorder: Send {
    /// Micro et son de l'ordinateur mixés (un appel).
    fn start(&mut self, output: &Path) -> anyhow::Result<()>;
    /// Micro seul (une dictée).
    fn start_mic(&mut self, output: &Path) -> anyhow::Result<()>;
    fn stop(&mut self) -> anyhow::Result<RecordingInfo>;
    /// Durée enregistrée, pauses retirées.
    fn elapsed_secs(&self) -> f64;
    /// Met en pause ou reprend : ce qui est capté pendant une pause n'est pas écrit.
    fn set_paused(&mut self, paused: bool);
}

/// Un enregistreur neuf. Un seul enregistre à la fois dans le processus (niveaux partagés).
pub fn recorder() -> Box<dyn Recorder> {
    Box::new(recorder::WasapiRecorder::new())
}

/// Niveau sonore de l'enregistrement en cours (RMS linéaire, le plus fort des deux sources), sans verrou.
pub fn recording_level() -> Option<f32> {
    dsp::LIVE_LEVELS.current()
}

/// Apps qui utilisent le micro, PDS OS exclue.
pub fn mic_apps() -> Vec<MicApp> {
    audio::apps_with_running(audio::Direction::Input)
}

/// Noms courts (`call_apps::short_name`) des apps qui jouent du son en ce moment.
pub fn processes_playing_audio() -> Vec<String> {
    audio::apps_with_running(audio::Direction::Output)
        .iter()
        .map(|app| crate::call_apps::short_name(&app.id))
        .collect()
}
