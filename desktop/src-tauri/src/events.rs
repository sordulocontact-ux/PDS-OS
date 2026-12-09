//! Noms des fenêtres et des événements, partagés avec les pages de PDS OS (`lib/desktop/bridge.ts`).

/// La fenêtre de l'app (PDS OS tel quel).
pub const WINDOW_MAIN: &str = "main";
/// La carte flottante « Réunion détectée » / enregistrement en cours (`/desktop/recorder`).
pub const WINDOW_RECORDER: &str = "recorder";
/// La pastille de la dictée (`/desktop/dictation`).
pub const WINDOW_DICTATION: &str = "dictation";

/// Une app d'appel tient le micro : proposer d'enregistrer. Charge : `{ service }`.
pub const EVENT_CALL_DETECTED: &str = "pds://call-detected";
/// « Enregistrer une réunion » dans la barre des menus.
pub const EVENT_RECORD_REQUESTED: &str = "pds://record-requested";
/// L'app d'appel a lâché le micro pendant l'enregistrement.
pub const EVENT_CALL_ENDED: &str = "pds://call-ended";
/// Niveau du son, 0..1, environ toutes les 90 ms. Charge : `{ level }`.
pub const EVENT_LEVEL: &str = "pds://level";
/// La carte d'enregistrement a changé de point de l'écran (`placement.rs`). Charge : `{ x, y }`,
/// chacun `start`, `center` ou `end` : sur un côté (`y` = `center`), la pastille passe en colonne.
pub const EVENT_PLACEMENT: &str = "pds://placement";
/// La dictée écoute, ou attend son texte. Charge : `{ state }`.
pub const EVENT_DICTATION: &str = "pds://dictation";
