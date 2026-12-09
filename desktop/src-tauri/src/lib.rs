//! App Mac de PDS OS (Tauri 2) : PDS OS dans une fenêtre, plus ce qu'un site ne peut pas faire.
//! - Enregistrer un appel (Meet, Zoom, WhatsApp…) sans partage d'écran : micro + son de l'ordinateur,
//!   proposé par une carte flottante quand une app d'appel prend le micro (`detect.rs`, `recording.rs`).
//! - Dicter partout, comme Wispr Flow : maintenir ⌥ Espace (`dictation.rs`).
//!
//! Les fenêtres chargent PDS OS en ligne (`windows::base_url`) ; tout ce qui touche aux données passe par
//! les pages de PDS OS et la session de l'utilisateur, jamais par l'app (`docs/APP-MAC.md`).

#[cfg(not(target_os = "macos"))]
compile_error!("L'app de bureau de PDS OS est pour Mac seulement.");

mod call_apps;
mod commands;
mod detect;
mod dictation;
mod events;
mod placement;
mod platform;
mod recording;
mod tray;
mod windows;

use tauri::ipc::CapabilityBuilder;
use tauri::Manager;

use events::{WINDOW_DICTATION, WINDOW_MAIN, WINDOW_RECORDER};

include!("allowed_commands.rs");


pub fn run() {
    env_logger::Builder::from_env(env_logger::Env::default().default_filter_or("info")).init();

    tauri::Builder::default()
        // Relancée (Dock, Spotlight) : la fenêtre revient ; `--record` (Raccourcis, Raycast :
        // `open -a "PDS OS" --args --record`) propose d'enregistrer une réunion.
        .plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
            if args.iter().any(|a| a == "--record") {
                tray::request_recording(app);
            } else {
                windows::show_main(app);
            }
        }))
        .plugin(dictation::shortcut_plugin())
        .manage(recording::CallRecording::default())
        .invoke_handler(tauri::generate_handler![
            commands::window_fit,
            commands::recorder_hide,
            commands::recorder_dismiss,
            placement::recorder_placement,
            commands::open_in_app,
            recording::recording_start,
            recording::recording_status,
            recording::recording_pause,
            recording::recording_read,
            recording::recording_stop,
            dictation::dictation_audio,
            dictation::dictation_insert,
            dictation::dictation_hide,
        ])
        .on_page_load(|webview, payload| {
            log::debug!("page {} : {:?} {}", webview.label(), payload.event(), payload.url());
        })
        .setup(|app| {
            let handle = app.handle().clone();
            // Les pages de PDS OS (et elles seules) peuvent appeler l'app.
            let mut capability = CapabilityBuilder::new("pds-os")
                .remote(format!("{}/*", windows::base_url()))
                .windows([WINDOW_MAIN, WINDOW_RECORDER, WINDOW_DICTATION])
                .permission("core:default")
                // `data-tauri-drag-region` : la première ligne de la barre latérale déplace la fenêtre.
                .permission("core:window:allow-start-dragging");
            // Les commandes de l'app, une par une (déclarées dans build.rs).
            for command in COMMANDS {
                capability = capability.permission(format!("allow-{}", command.replace('_', "-")));
            }
            handle.add_capability(capability)?;
            let dictation = dictation::setup(&handle);
            app.manage(dictation);
            app.manage(placement::Placement::load(&handle));
            windows::create_all(&handle)?;
            tray::create(&handle)?;
            detect::spawn(handle);
            log::info!("PDS OS démarrée sur {}", windows::base_url());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("PDS OS n'a pas pu démarrer");
}
