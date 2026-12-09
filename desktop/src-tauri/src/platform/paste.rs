//! Taper le texte d'une dictée là où est le curseur, comme Wispr Flow : le texte passe par le
//! presse-papiers, un ⌘V est envoyé à l'app au premier plan, puis l'ancien contenu (texte) est remis.
//!
//! Envoyer une touche à une autre app demande l'autorisation « Accessibilité » (Réglages Système ›
//! Confidentialité et sécurité). Demandée une fois par lancement ; sans elle, le texte reste dans le
//! presse-papiers et la pastille dit « collez avec ⌘V ».

use std::ffi::c_void;
use std::io::Write;
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;
use std::time::Duration;

use objc2_foundation::{NSDictionary, NSNumber, NSString};

/// Délai avant de remettre l'ancien presse-papiers : l'app cible lit le collage de façon asynchrone.
const RESTORE_AFTER: Duration = Duration::from_millis(600);
/// `kVK_ANSI_V`.
const KEY_V: u16 = 9;
/// `kCGEventFlagMaskCommand`.
const FLAG_COMMAND: u64 = 1 << 20;
/// `kCGHIDEventTap`.
const HID_EVENT_TAP: u32 = 0;

#[link(name = "ApplicationServices", kind = "framework")]
extern "C" {
    fn AXIsProcessTrustedWithOptions(options: *const c_void) -> bool;
    static kAXTrustedCheckOptionPrompt: *const c_void;
}

#[link(name = "CoreGraphics", kind = "framework")]
extern "C" {
    fn CGEventCreateKeyboardEvent(source: *const c_void, key: u16, down: bool) -> *mut c_void;
    fn CGEventSetFlags(event: *mut c_void, flags: u64);
    fn CGEventPost(tap: u32, event: *mut c_void);
}

#[link(name = "CoreFoundation", kind = "framework")]
extern "C" {
    fn CFRelease(cf: *const c_void);
}

static PROMPTED: AtomicBool = AtomicBool::new(false);

/// Ce qui est arrivé au texte.
#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Outcome {
    /// Collé dans l'app au premier plan.
    Pasted,
    /// Laissé dans le presse-papiers (pas d'autorisation Accessibilité).
    Copied,
}

/// L'app a-t-elle l'autorisation Accessibilité ? La demande à macOS la première fois.
fn trusted() -> bool {
    let prompt = !PROMPTED.swap(true, Ordering::Relaxed);
    // SAFETY : `kAXTrustedCheckOptionPrompt` est une CFString constante, pontée sans frais avec
    // NSString ; le dictionnaire vit pendant l'appel.
    unsafe {
        let key = &*kAXTrustedCheckOptionPrompt.cast::<NSString>();
        let value = NSNumber::new_bool(prompt);
        let options = NSDictionary::from_slices(&[key], &[&*value]);
        AXIsProcessTrustedWithOptions((&*options as *const NSDictionary<NSString, NSNumber>).cast())
    }
}

/// Envoie ⌘V à l'app au premier plan.
fn press_paste() {
    // SAFETY : événements créés puis relâchés ici ; source nulle = état combiné de la session.
    unsafe {
        for down in [true, false] {
            let event = CGEventCreateKeyboardEvent(std::ptr::null(), KEY_V, down);
            if event.is_null() {
                continue;
            }
            CGEventSetFlags(event, FLAG_COMMAND);
            CGEventPost(HID_EVENT_TAP, event);
            CFRelease(event);
        }
    }
}

fn read_clipboard() -> Option<String> {
    let output = Command::new("/usr/bin/pbpaste").output().ok()?;
    output
        .status
        .success()
        .then(|| String::from_utf8(output.stdout).ok())
        .flatten()
}

/// Presse-papiers par `pbcopy` (texte passé sur stdin, jamais en argument).
fn write_clipboard(text: &str) -> anyhow::Result<()> {
    let mut child = Command::new("/usr/bin/pbcopy")
        .stdin(Stdio::piped())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()?;
    child
        .stdin
        .take()
        .ok_or_else(|| anyhow::anyhow!("pbcopy : stdin indisponible"))?
        .write_all(text.as_bytes())?;
    anyhow::ensure!(child.wait()?.success(), "pbcopy a échoué");
    Ok(())
}

/// Tape `text` dans l'app au premier plan. Bloque ~0,6 s : à appeler hors du thread principal.
pub fn insert(text: &str) -> anyhow::Result<Outcome> {
    let previous = read_clipboard();
    write_clipboard(text)?;
    if !trusted() {
        log::info!("dictée : pas d'autorisation Accessibilité, texte laissé dans le presse-papiers");
        return Ok(Outcome::Copied);
    }
    // Laisse le temps aux touches du raccourci d'être relâchées.
    thread::sleep(Duration::from_millis(60));
    press_paste();
    thread::sleep(RESTORE_AFTER);
    if let Some(previous) = previous.filter(|p| !p.is_empty()) {
        if let Err(e) = write_clipboard(&previous) {
            log::warn!("dictée : presse-papiers non restauré : {e:#}");
        }
    }
    Ok(Outcome::Pasted)
}
