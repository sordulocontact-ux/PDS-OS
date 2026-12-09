include!("src/allowed_commands.rs");

fn main() {
    // L'adresse de PDS OS est lue à la compilation (`windows::base_url`).
    println!("cargo:rerun-if-env-changed=PDS_OS_URL");
    tauri_build::try_build(
        tauri_build::Attributes::new()
            .app_manifest(tauri_build::AppManifest::new().commands(COMMANDS)),
    )
    .expect("configuration Tauri invalide");
}
