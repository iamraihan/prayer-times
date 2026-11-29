//! Alarm delivery: system notification, the always-on-top popup window and
//! human-readable message copy.

use std::sync::atomic::{AtomicU64, Ordering};
use std::time::Duration;

use chrono::{DateTime, Timelike};
use chrono_tz::Tz;
use tauri::{AppHandle, Manager, WebviewUrl, webview::WebviewWindowBuilder};
use tauri_plugin_notification::NotificationExt;

use crate::models::AlarmMessageDto;

pub const ALARM_WINDOW: &str = "alarm";

/// How long the popup stays unfocusable after it appears (see `show_window`).
const UNFOCUSABLE_AFTER_SHOW: Duration = Duration::from_secs(1);

/// Counts `show_window` calls, so only the latest show makes the popup
/// focusable again.
static SHOW_GENERATION: AtomicU64 = AtomicU64::new(0);

/// Creates the popup window once, hidden; it is only shown while an alarm is
/// active. Created eagerly so the first alarm shows instantly.
pub fn ensure_window(app: &AppHandle) {
    if app.get_webview_window(ALARM_WINDOW).is_some() {
        return;
    }
    let _ = WebviewWindowBuilder::new(
        app,
        ALARM_WINDOW,
        WebviewUrl::App("alarm.html".into()),
    )
    .title("Prayer Alarm")
    .inner_size(460.0, 580.0)
    .resizable(false)
    .decorations(false)
    .skip_taskbar(true)
    .always_on_top(true)
    .visible(false)
    .center()
    .build();
}

/// Shows the popup on top without taking keyboard focus: the user may be
/// typing when an alarm rings, and a focused popup would take their next
/// Space or Enter as "Got it" and close before they ever saw it. `show()`
/// gives the window focus, and building it with `focused(false)` doesn't
/// help (tao re-enables focus at the first draw on Linux, and forgets the
/// flag after creation on Windows), so it is made unfocusable while it
/// appears, then focusable again so a click can still focus it (to type a
/// custom snooze). An alarm shown within that second of another gets its own
/// full second. Verified on Linux (X11); on Windows `show()` may still
/// activate it, but with no button pre-selected a keystroke can't answer it.
pub fn show_window(app: &AppHandle) {
    if let Some(win) = app.get_webview_window(ALARM_WINDOW) {
        let generation = SHOW_GENERATION.fetch_add(1, Ordering::SeqCst) + 1;
        let _ = win.set_focusable(false);
        let _ = win.center();
        let _ = win.show();
        std::thread::spawn(move || {
            std::thread::sleep(UNFOCUSABLE_AFTER_SHOW);
            if SHOW_GENERATION.load(Ordering::SeqCst) == generation {
                let _ = win.set_focusable(true);
            }
        });
    }
}

pub fn hide_window(app: &AppHandle) {
    if let Some(win) = app.get_webview_window(ALARM_WINDOW) {
        let _ = win.hide();
    }
}

pub fn notify(app: &AppHandle, message: &AlarmMessageDto) {
    let _ = app
        .notification()
        .builder()
        .title(&message.title)
        .body(&message.body)
        .show();
}

/// "5:45 PM" or "17:45" in the location's timezone.
pub fn fmt_time(t: &DateTime<Tz>, mode_24h: bool) -> String {
    let (h, m) = (t.hour(), t.minute());
    if mode_24h {
        format!("{h:02}:{m:02}")
    } else {
        let suffix = if h < 12 { "AM" } else { "PM" };
        let h12 = match h % 12 {
            0 => 12,
            other => other,
        };
        format!("{h12}:{m:02} {suffix}")
    }
}
