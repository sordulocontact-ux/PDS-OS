//! Les trois fenêtres. Toutes chargent PDS OS en ligne (`base_url`) : l'app de bureau n'embarque pas
//! le site, elle l'ouvre, et la session (cookies) est commune aux trois fenêtres.
//!
//! - `main` : PDS OS tel quel. La fermer la cache : l'app reste dans la barre des menus pour détecter
//!   les appels et écouter le raccourci de dictée.
//! - `recorder` : la carte flottante (`/desktop/recorder`), en haut à droite de l'écran par défaut, comme
//!   celle de Notion ; on la glisse vers un coin ou le milieu d'un bord (`placement.rs`). À la taille exacte
//!   de la carte (`window_fit`), coins arrondis et ombre de macOS : une marge transparente autour de la
//!   carte était voilée de gris par la vue web.
//! - `dictation` : la pastille de la dictée (`/desktop/dictation`), en bas au centre. Jamais focalisable,
//!   la souris la traverse : le texte doit arriver dans l'app où l'on écrit.

use tauri::{
    AppHandle, LogicalPosition, LogicalSize, Manager, TitleBarStyle, WebviewUrl, WebviewWindow,
    WebviewWindowBuilder, WindowEvent,
};

use objc2::msg_send;
use objc2::runtime::{AnyObject, Bool};

use crate::events::{WINDOW_DICTATION, WINDOW_MAIN, WINDOW_RECORDER};
use crate::placement;
/// Les trois boutons de la fenêtre principale, centrés sur la bande de titre de 56 px (`[data-sidebar-head]`,
/// app/globals.css), comme le bandeau du titre des pages. Mesuré sur macOS 26 : le haut des boutons (14 px)
/// tombe à `y - 9` ; 30 les met à 21 px du haut, centrés à 28 px.
const TRAFFIC_LIGHTS: (f64, f64) = (16.0, 30.0);
/// Distance entre la pastille et le bas de l'écran (au-dessus du Dock).
const BOTTOM: f64 = 24.0;

/// Adresse de PDS OS : `PDS_OS_URL` à la compilation, sinon le serveur local en dev et la prod sinon.
pub fn base_url() -> String {
    let url = option_env!("PDS_OS_URL").unwrap_or(if cfg!(debug_assertions) {
        "http://localhost:3000"
    } else {
        "https://pds-os.vercel.app"
    });
    url.trim_end_matches('/').to_owned()
}

fn url(path: &str) -> tauri::Result<WebviewUrl> {
    let parsed = tauri::Url::parse(&format!("{}{path}", base_url()))
        .map_err(tauri::Error::InvalidUrl)?;
    Ok(WebviewUrl::External(parsed))
}

pub fn create_all(app: &AppHandle) -> tauri::Result<()> {
    let main = WebviewWindowBuilder::new(app, WINDOW_MAIN, url("/app")?)
        .title("PDS OS")
        // No title bar of its own, as Notion, Claude or Teams: the page goes up to the top and the
        // window's three buttons open the sidebar's first row, « replier » and « + » right beside them
        // (`[data-sidebar-head]`, app/globals.css).
        .title_bar_style(TitleBarStyle::Overlay)
        .hidden_title(true)
        .traffic_light_position(LogicalPosition::new(TRAFFIC_LIGHTS.0, TRAFFIC_LIGHTS.1))
        // Marks the page as shown in the Mac app (`html[data-desktop-app]`, app/globals.css): no logo in
        // its navigation, the window and the Dock carry it.
        .initialization_script("document.documentElement.dataset.desktopApp = '';")
        // Tauri's own drag and drop handler claims every drag over the window (it answers « handled »,
        // so WKWebView never sees it): the page's HTML drag and drop (Planning, a file dropped on PO or
        // on Justificatifs) would never get its `drop`. The app reads no native drop event.
        .disable_drag_drop_handler()
        .inner_size(1280.0, 800.0)
        .min_inner_size(960.0, 640.0)
        .center()
        .build()?;
    let hide_on_close = main.clone();
    main.on_window_event(move |event| {
        if let WindowEvent::CloseRequested { api, .. } = event {
            api.prevent_close();
            let _ = hide_on_close.hide();
        }
    });

    let recorder = floating(app, WINDOW_RECORDER, "/desktop/recorder")?;
    let moved = recorder.clone();
    recorder.on_window_event(move |event| {
        if let WindowEvent::Moved(_) = event {
            placement::on_moved(&moved);
        }
    });
    let dictation = floating(app, WINDOW_DICTATION, "/desktop/dictation")?;
    dictation.set_ignore_cursor_events(true)?;
    dictation.set_focusable(false)?;
    Ok(())
}

/// Une fenêtre flottante : transparente, sans cadre, au-dessus de tout, sur tous les bureaux, cachée.
fn floating(app: &AppHandle, label: &str, path: &str) -> tauri::Result<WebviewWindow> {
    WebviewWindowBuilder::new(app, label, url(path)?)
        .title("PDS OS")
        .inner_size(320.0, 120.0)
        .resizable(false)
        .maximizable(false)
        .minimizable(false)
        .decorations(false)
        .transparent(true)
        // L'ombre de macOS, qui suit les coins arrondis de la fenêtre (`round_corners`).
        .shadow(true)
        .always_on_top(true)
        .skip_taskbar(true)
        .visible_on_all_workspaces(true)
        .visible(false)
        .focused(false)
        // Un clic sur la carte agit tout de suite (Pause, Arrêter), sans d'abord l'activer.
        .accept_first_mouse(true)
        .build()
}

/// Montre une fenêtre flottante sans voler le focus de l'app au premier plan.
pub fn show_floating(app: &AppHandle, label: &str) {
    let Some(window) = app.get_webview_window(label) else {
        return;
    };
    let focusable = label != WINDOW_DICTATION;
    let _ = window.set_focusable(false);
    if let Err(e) = window.show() {
        log::warn!("fenêtre {label} : affichage impossible : {e}");
    }
    if focusable {
        let _ = window.set_focusable(true);
    }
}

pub fn hide(app: &AppHandle, label: &str) {
    if let Some(window) = app.get_webview_window(label) {
        let _ = window.hide();
    }
}

/// Ajuste la fenêtre à sa carte (taille et rayon CSS), la replace à sa place (la pastille de la dictée en
/// bas au centre, la carte d'enregistrement à son point, `placement.rs`) et arrondit ses coins.
pub fn fit(app: &AppHandle, label: &str, width: f64, height: f64, radius: f64) -> tauri::Result<()> {
    let Some(window) = app.get_webview_window(label) else {
        return Ok(());
    };
    let (w, h) = (width, height);
    window.set_size(LogicalSize::new(w, h))?;
    round_corners(&window, radius.min(h / 2.0));
    if label == WINDOW_RECORDER {
        return match placement::recorder_position(&window, w, h) {
            Some(position) => window.set_position(position),
            None => Ok(()),
        };
    }
    let Some(monitor) = app.primary_monitor()? else {
        return Ok(());
    };
    let scale = monitor.scale_factor();
    let area = monitor.work_area();
    let left = area.position.x as f64 / scale;
    let bottom = (area.position.y + area.size.height as i32) as f64 / scale;
    let width = area.size.width as f64 / scale;
    window.set_position(LogicalPosition::new(
        left + (width - w) / 2.0,
        bottom - h - BOTTOM,
    ))
}

/// Coins arrondis de la fenêtre (le calque de sa vue coupe la vue web) et ombre de macOS recalculée sur
/// cette forme. Sur le thread principal (AppKit).
fn round_corners(window: &WebviewWindow, radius: f64) {
    let target = window.clone();
    let _ = window.run_on_main_thread(move || {
        let Ok(ns_window) = target.ns_window() else {
            return;
        };
        let ns_window = ns_window.cast::<AnyObject>();
        // SAFETY : NSWindow vivant fourni par Tauri, utilisé sur le thread principal ; contentView et son
        // calque appartiennent à la fenêtre, on ne fait que régler leurs propriétés.
        unsafe {
            let view: *mut AnyObject = msg_send![ns_window, contentView];
            if view.is_null() {
                return;
            }
            let _: () = msg_send![view, setWantsLayer: Bool::YES];
            let layer: *mut AnyObject = msg_send![view, layer];
            if !layer.is_null() {
                let _: () = msg_send![layer, setCornerRadius: radius];
                let _: () = msg_send![layer, setMasksToBounds: Bool::YES];
            }
            let _: () = msg_send![ns_window, invalidateShadow];
        }
    });
}

/// Ouvre une page de PDS OS dans la fenêtre principale et la met au premier plan. `path` : un chemin
/// du site (`/app/calls/…`), jamais une adresse complète.
pub fn open_in_main(app: &AppHandle, path: &str) -> tauri::Result<()> {
    if !path.starts_with('/') || path.starts_with("//") {
        return Ok(());
    }
    let Some(window) = app.get_webview_window(WINDOW_MAIN) else {
        return Ok(());
    };
    if let WebviewUrl::External(target) = url(path)? {
        window.navigate(target)?;
    }
    show_main(app);
    Ok(())
}

pub fn show_main(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(WINDOW_MAIN) {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}
