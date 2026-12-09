// Pas de fenêtre de console en release (sans effet sur Mac, gardé par convention Tauri).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    pds_os_desktop_lib::run();
}
