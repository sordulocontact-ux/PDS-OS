//! L'icône de la barre des menus : l'app reste là quand sa fenêtre est fermée.

use tauri::image::Image;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{AppHandle, Emitter, Manager};

use crate::dictation::Dictation;
use crate::events::{EVENT_RECORD_REQUESTED, WINDOW_RECORDER};
use crate::windows;

const RECORD: &str = "record";
const OPEN: &str = "open";
const QUIT: &str = "quit";

pub fn create(app: &AppHandle) -> tauri::Result<()> {
    let shortcut = app
        .state::<Dictation>()
        .label
        .lock()
        .ok()
        .and_then(|label| *label);
    let dictation = match shortcut {
        Some(label) => format!("Dictée : maintenir {label}"),
        None => "Dictée : raccourci indisponible".to_owned(),
    };
    let menu = Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, RECORD, "Enregistrer une réunion", true, None::<&str>)?,
            &MenuItem::with_id(app, OPEN, "Ouvrir PDS OS", true, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "dictation", dictation, false, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, QUIT, "Quitter PDS OS", true, None::<&str>)?,
        ],
    )?;
    let mut tray = TrayIconBuilder::with_id("pds")
        .tooltip("PDS OS")
        .menu(&menu)
        .show_menu_on_left_click(true)
        .on_menu_event(|app, event| match event.id().as_ref() {
            RECORD => request_recording(app),
            OPEN => windows::show_main(app),
            QUIT => app.exit(0),
            _ => {}
        });
    // Le monogramme seul, en image modèle : macOS le teinte en blanc sur une barre des menus sombre, en
    // noir sur une claire, comme les icônes voisines (Sacha, 01/12/2026).
    let icon = Image::from_bytes(include_bytes!("../icons/tray.png"))?;
    tray = tray.icon(icon).icon_as_template(true);
    tray.build(app)?;
    Ok(())
}

/// « Enregistrer une réunion » : la carte s'ouvre, sans appel détecté.
pub fn request_recording(app: &AppHandle) {
    let _ = app.emit(EVENT_RECORD_REQUESTED, ());
    windows::show_floating(app, WINDOW_RECORDER);
}
