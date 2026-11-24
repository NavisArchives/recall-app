use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::time::Duration;
use tauri::{Theme, WebviewUrl, WebviewWindowBuilder};
use url::Url;

struct LaunchConfig {
    kiosk: bool,
    admin: bool,
    target_url: Option<String>,
}

fn parse_launch_config() -> LaunchConfig {
    let args: Vec<String> = std::env::args().collect();
    let mut kiosk = std::env::var("RECALL_KIOSK")
        .map(|v| v == "1" || v.eq_ignore_ascii_case("true"))
        .unwrap_or(false);
    let mut admin = false;
    let mut target_url = std::env::var("RECALL_APP_URL")
        .ok()
        .filter(|v| !v.trim().is_empty());

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--kiosk" => kiosk = true,
            "--admin" => admin = true,
            "--url" => {
                if let Some(next) = args.get(i + 1) {
                    target_url = Some(next.clone());
                    i += 1;
                }
            }
            arg if arg.starts_with("--url=") => {
                target_url = Some(arg.trim_start_matches("--url=").to_string());
            }
            _ => {}
        }
        i += 1;
    }

    LaunchConfig {
        kiosk,
        admin,
        target_url,
    }
}

/// Returns true only when `127.0.0.1:<port>` answers `GET /` with HTTP 200 HTML.
fn local_serves_html(port: u16) -> bool {
    let addr: SocketAddr = ([127, 0, 0, 1], port).into();
    let Ok(mut stream) = TcpStream::connect_timeout(&addr, Duration::from_millis(180)) else {
        return false;
    };
    let _ = stream.set_read_timeout(Some(Duration::from_millis(250)));
    let _ = stream.set_write_timeout(Some(Duration::from_millis(250)));
    let req = format!(
        "GET / HTTP/1.1\r\nHost: localhost:{port}\r\nAccept: text/html\r\nConnection: close\r\n\r\n"
    );
    if stream.write_all(req.as_bytes()).is_err() {
        return false;
    }
    let mut buf = [0u8; 2048];
    let Ok(n) = stream.read(&mut buf) else {
        return false;
    };
    let head = String::from_utf8_lossy(&buf[..n]).to_ascii_lowercase();
    head.starts_with("http/1.1 200") && head.contains("text/html")
}

fn resolve_webview_url(cfg: &LaunchConfig) -> WebviewUrl {
    // 1. Explicit URL (--url or RECALL_APP_URL)
    let explicit = cfg.target_url.clone().or_else(|| {
        if cfg!(debug_assertions) {
            None
        } else if local_serves_html(4000) {
            // Same-origin Express backend serving frontend/dist (macOS local & Raspberry Pi)
            Some("http://localhost:4000".to_string())
        } else if local_serves_html(5173) {
            // Running Vite dev server fallback
            Some("http://localhost:5173".to_string())
        } else {
            None
        }
    });

    if let Some(raw) = explicit {
        let mut base = raw.trim_end_matches('/').to_string();
        if cfg.admin {
            if !base.ends_with("/admin") {
                base.push_str("/admin");
            }
        } else if !cfg.kiosk && cfg.target_url.is_none() {
            // Desktop app opens directly to the sign-in door, never the marketing landing page.
            base.push_str("/login");
        }
        if let Ok(parsed) = Url::parse(&base) {
            return WebviewUrl::External(parsed);
        }
    }

    // Fallback to bundled frontend assets inside Recall.app (never a black 404 screen)
    if cfg.admin {
        WebviewUrl::App("admin".into())
    } else if cfg.kiosk {
        WebviewUrl::App("index.html".into())
    } else {
        WebviewUrl::App("login".into())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let cfg = parse_launch_config();

    tauri::Builder::default()
        .setup(move |app| {
            #[cfg(target_os = "macos")]
            {
                use tauri::menu::{MenuBuilder, SubmenuBuilder};
                let app_menu = SubmenuBuilder::new(app, "Recall")
                    .about(None)
                    .separator()
                    .hide()
                    .hide_others()
                    .show_all()
                    .separator()
                    .quit()
                    .build()?;
                let edit_menu = SubmenuBuilder::new(app, "Edit")
                    .undo()
                    .redo()
                    .separator()
                    .cut()
                    .copy()
                    .paste()
                    .select_all()
                    .build()?;
                let window_menu = SubmenuBuilder::new(app, "Window")
                    .minimize()
                    .maximize()
                    .separator()
                    .close_window()
                    .build()?;
                let menu = MenuBuilder::new(app)
                    .items(&[&app_menu, &edit_menu, &window_menu])
                    .build()?;
                app.set_menu(menu)?;
            }

            let url = resolve_webview_url(&cfg);
            let mut builder = WebviewWindowBuilder::new(app, "main", url)
                .title("Recall")
                .theme(Some(Theme::Dark))
                .background_color(tauri::window::Color(10, 11, 13, 255));

            if cfg.kiosk {
                builder = builder
                    .fullscreen(true)
                    .decorations(false)
                    .always_on_top(true)
                    .resizable(false);
            } else {
                builder = builder
                    .inner_size(1280.0, 840.0)
                    .min_inner_size(960.0, 640.0)
                    .center();
            }

            builder.build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Recall desktop application");
}
