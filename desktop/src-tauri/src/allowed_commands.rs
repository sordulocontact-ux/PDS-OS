// Commandes que les pages de PDS OS peuvent appeler, lu par `build.rs` (permissions `allow-…` générées)
// et par `lib.rs` (accordées aux pages). Une page distante n'a droit qu'à ce qui est listé ici.
const COMMANDS: &[&str] = &[
    "window_fit",
    "recorder_hide",
    "recorder_dismiss",
    "recorder_placement",
    "open_in_app",
    "recording_start",
    "recording_status",
    "recording_pause",
    "recording_read",
    "recording_stop",
    "dictation_audio",
    "dictation_insert",
    "dictation_hide",
];
