//! Commandes des fenêtres flottantes, appelées par les pages de PDS OS (`lib/desktop/bridge.ts`).

use std::sync::atomic::Ordering;

use tauri::AppHandle;

use crate::detect::DISMISSED;
use crate::events::{WINDOW_DICTATION, WINDOW_RECORDER};
use crate::windows;

/// La carte a changé de taille : la fenêtre la suit, prend son arrondi et reste dans son coin.
#[tauri::command]
pub fn window_fit(
    app: AppHandle,
    window: String,
    width: f64,
    height: f64,
    radius: f64,
) -> Result<(), String> {
    let label = match window.as_str() {
        WINDOW_RECORDER => WINDOW_RECORDER,
        WINDOW_DICTATION => WINDOW_DICTATION,
        _ => return Err("fenêtre inconnue".into()),
    };
    log::debug!("fenêtre {label} ajustée à {width} × {height}, rayon {radius}");
    windows::fit(&app, label, width, height, radius).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn recorder_hide(app: AppHandle) {
    windows::hide(&app, WINDOW_RECORDER);
}

/// La croix de « Réunion détectée » : plus de proposition jusqu'à la fin de cet appel.
#[tauri::command]
pub fn recorder_dismiss(app: AppHandle) {
    DISMISSED.store(true, Ordering::Relaxed);
    windows::hide(&app, WINDOW_RECORDER);
}

/// Ouvre une page de PDS OS (`/app/calls/…`) dans la fenêtre principale.
#[tauri::command]
pub fn open_in_app(app: AppHandle, path: String) -> Result<(), String> {
    windows::open_in_main(&app, &path).map_err(|e| e.to_string())
}
