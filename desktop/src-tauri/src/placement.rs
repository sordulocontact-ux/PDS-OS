//! Place de la carte d'enregistrement (`recorder`) : l'un des huit points de l'écran, les quatre coins et
//! le milieu de chaque bord (Sacha, 03/12/2026). On la glisse où l'on veut ; lâchée, elle file au point le
//! plus proche, comme un aimant, et y reste d'une réunion et d'un lancement à l'autre (fichier
//! `recorder-position` du dossier de configuration de l'app). Elle grandit (« L'appel semble terminé »)
//! sans quitter son point : un point à droite la fait grandir vers la gauche, en bas vers le haut.

use std::fs;
use std::path::PathBuf;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;
use std::thread;
use std::time::Duration;

use serde::Serialize;
use tauri::{AppHandle, Emitter, LogicalPosition, Manager, Monitor, WebviewWindow};

use crate::events::EVENT_PLACEMENT;

/// Distance entre la carte et les bords de la zone utile de l'écran (barre des menus et Dock exclus).
pub const EDGE: f64 = 12.0;
/// Temps sans mouvement, souris lâchée, avant de filer au point le plus proche.
const SETTLE: Duration = Duration::from_millis(120);
/// Durée et nombre d'étapes du trajet vers le point.
const GLIDE: Duration = Duration::from_millis(220);
const GLIDE_STEPS: u32 = 14;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Align {
    Start,
    Center,
    End,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Anchor {
    pub x: Align,
    pub y: Align,
}

impl Anchor {
    /// En haut à droite, comme la carte de Notion : la place de départ.
    const DEFAULT: Anchor = Anchor {
        x: Align::End,
        y: Align::Start,
    };

    /// Les huit points : tous sauf le centre de l'écran.
    fn all() -> impl Iterator<Item = Anchor> {
        const ALIGNS: [Align; 3] = [Align::Start, Align::Center, Align::End];
        ALIGNS
            .into_iter()
            .flat_map(|y| ALIGNS.into_iter().map(move |x| Anchor { x, y }))
            .filter(|a| !(a.x == Align::Center && a.y == Align::Center))
    }

    fn encode(self) -> String {
        format!("{} {}", code(self.x), code(self.y))
    }

    fn decode(text: &str) -> Option<Anchor> {
        let mut parts = text.split_whitespace().map(decode_align);
        let anchor = Anchor {
            x: parts.next()??,
            y: parts.next()??,
        };
        (anchor.x != Align::Center || anchor.y != Align::Center).then_some(anchor)
    }
}

fn code(align: Align) -> &'static str {
    match align {
        Align::Start => "start",
        Align::Center => "center",
        Align::End => "end",
    }
}

fn decode_align(text: &str) -> Option<Align> {
    match text {
        "start" => Some(Align::Start),
        "center" => Some(Align::Center),
        "end" => Some(Align::End),
        _ => None,
    }
}

/// État partagé : le point choisi, et un compteur de mouvements pour attendre la fin d'un glisser.
pub struct Placement {
    anchor: Mutex<Anchor>,
    moves: AtomicU64,
}

impl Placement {
    pub fn load(app: &AppHandle) -> Self {
        let anchor = file(app)
            .and_then(|path| fs::read_to_string(path).ok())
            .and_then(|text| Anchor::decode(&text))
            .unwrap_or(Anchor::DEFAULT);
        Self {
            anchor: Mutex::new(anchor),
            moves: AtomicU64::new(0),
        }
    }

    fn anchor(&self) -> Anchor {
        self.anchor.lock().map_or(Anchor::DEFAULT, |a| *a)
    }
}

/// Le point de la carte, pour la page : sur un côté, la pastille se met en colonne.
#[derive(Clone, Serialize)]
pub struct PlacementInfo {
    x: &'static str,
    y: &'static str,
}

impl From<Anchor> for PlacementInfo {
    fn from(anchor: Anchor) -> Self {
        Self {
            x: code(anchor.x),
            y: code(anchor.y),
        }
    }
}

/// Lu par la page à son ouverture ; ensuite `EVENT_PLACEMENT` à chaque nouveau point.
#[tauri::command]
pub fn recorder_placement(placement: tauri::State<'_, Placement>) -> PlacementInfo {
    placement.anchor().into()
}

fn file(app: &AppHandle) -> Option<PathBuf> {
    app.path()
        .app_config_dir()
        .ok()
        .map(|dir| dir.join("recorder-position"))
}

fn save(app: &AppHandle, anchor: Anchor) {
    let Some(path) = file(app) else { return };
    if let Some(dir) = path.parent() {
        let _ = fs::create_dir_all(dir);
    }
    if let Err(e) = fs::write(&path, anchor.encode()) {
        log::warn!("place de la carte non enregistrée : {e}");
    }
}

/// Coin haut gauche (en points) d'une fenêtre `w` × `h` placée au point `anchor` de l'écran.
fn position(monitor: &Monitor, anchor: Anchor, w: f64, h: f64) -> LogicalPosition<f64> {
    let scale = monitor.scale_factor();
    let area = monitor.work_area();
    let (left, top) = (
        area.position.x as f64 / scale,
        area.position.y as f64 / scale,
    );
    let (right, bottom) = (
        left + area.size.width as f64 / scale,
        top + area.size.height as f64 / scale,
    );
    let along = |align, start: f64, end: f64, size: f64| match align {
        Align::Start => start + EDGE,
        Align::Center => (start + end - size) / 2.0,
        Align::End => end - size - EDGE,
    };
    LogicalPosition::new(
        along(anchor.x, left, right, w),
        along(anchor.y, top, bottom, h),
    )
}

/// L'écran de la carte (celui où on l'a lâchée), sinon l'écran principal.
fn monitor_of(window: &WebviewWindow) -> Option<Monitor> {
    window
        .current_monitor()
        .ok()
        .flatten()
        .or_else(|| window.primary_monitor().ok().flatten())
}

/// Où mettre la carte, à sa taille `w` × `h` : à son point, sur son écran.
pub fn recorder_position(window: &WebviewWindow, w: f64, h: f64) -> Option<LogicalPosition<f64>> {
    let anchor = window.app_handle().state::<Placement>().anchor();
    monitor_of(window).map(|monitor| position(&monitor, anchor, w, h))
}

/// La fenêtre a bougé (glissée, ou replacée par l'app) : une fois la souris lâchée et la fenêtre
/// immobile, elle file au point le plus proche. Replacée par l'app, elle y est déjà : rien ne bouge.
pub fn on_moved(window: &WebviewWindow) {
    let placement = window.app_handle().state::<Placement>();
    let turn = placement.moves.fetch_add(1, Ordering::SeqCst) + 1;
    let window = window.clone();
    thread::spawn(move || {
        thread::sleep(SETTLE);
        let moves = || window.app_handle().state::<Placement>().moves.load(Ordering::SeqCst);
        // Encore tenue à la souris (glisser arrêté un instant) : attendre qu'on la lâche.
        while mouse_down() {
            if moves() != turn {
                return;
            }
            thread::sleep(Duration::from_millis(40));
        }
        if moves() == turn {
            snap(&window);
        }
    });
}

fn snap(window: &WebviewWindow) {
    let (Some(monitor), Ok(scale), Ok(size), Ok(at)) = (
        monitor_of(window),
        window.scale_factor(),
        window.outer_size(),
        window.outer_position(),
    ) else {
        return;
    };
    let (w, h) = (size.width as f64 / scale, size.height as f64 / scale);
    let from = LogicalPosition::new(at.x as f64 / scale, at.y as f64 / scale);
    let distance = |p: &LogicalPosition<f64>| (p.x - from.x).hypot(p.y - from.y);
    let Some((anchor, to)) = Anchor::all()
        .map(|anchor| (anchor, position(&monitor, anchor, w, h)))
        .min_by(|(_, a), (_, b)| distance(a).total_cmp(&distance(b)))
    else {
        return;
    };
    let placement = window.app_handle().state::<Placement>();
    if placement.anchor() != anchor {
        if let Ok(mut current) = placement.anchor.lock() {
            *current = anchor;
        }
        save(window.app_handle(), anchor);
        let _ = window.emit(EVENT_PLACEMENT, PlacementInfo::from(anchor));
    }
    if distance(&to) < 1.0 {
        return;
    }
    // Le trajet, en décélérant (ease-out cubique) ; ses propres mouvements relancent `on_moved`, qui
    // trouve la carte déjà à son point.
    for step in 1..=GLIDE_STEPS {
        let t = f64::from(step) / f64::from(GLIDE_STEPS);
        let eased = 1.0 - (1.0 - t).powi(3);
        let _ = window.set_position(LogicalPosition::new(
            from.x + (to.x - from.x) * eased,
            from.y + (to.y - from.y) * eased,
        ));
        thread::sleep(GLIDE / GLIDE_STEPS);
    }
}

#[link(name = "CoreGraphics", kind = "framework")]
extern "C" {
    /// `CGEventSourceButtonState(kCGEventSourceStateCombinedSessionState, kCGMouseButtonLeft)`.
    fn CGEventSourceButtonState(state: i32, button: u32) -> bool;
}

/// Le bouton gauche de la souris (ou le pavé) est-il enfoncé ? Sans autorisation, sur tout thread.
fn mouse_down() -> bool {
    // SAFETY : fonction de CoreGraphics sans pointeur, qui lit l'état courant du bouton.
    unsafe { CGEventSourceButtonState(0, 0) }
}

#[cfg(test)]
mod tests {
    use super::{Align, Anchor};

    #[test]
    fn eight_points_without_the_centre() {
        assert_eq!(Anchor::all().count(), 8);
        assert!(Anchor::all().all(|a| a.x != Align::Center || a.y != Align::Center));
    }

    #[test]
    fn a_saved_point_reads_back() {
        for anchor in Anchor::all() {
            assert_eq!(Anchor::decode(&anchor.encode()), Some(anchor));
        }
        assert_eq!(Anchor::decode("center center"), None);
        assert_eq!(Anchor::decode("n'importe quoi"), None);
    }
}
