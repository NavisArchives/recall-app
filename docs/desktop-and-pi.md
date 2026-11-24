# Recall Desktop (macOS) & Raspberry Pi (ARM64)

Recall ships as a single React + TypeScript codebase packaged with **Tauri v2** for:

- **macOS (`.app` / `.dmg`)** — native WKWebView desktop workspace for family members and carers, with a dark overlay titlebar, custom macOS app icon, and a ~10 MB native bundle.
- **Raspberry Pi 4 / 5 (ARM64 Linux `.deb` / AppImage)** — dedicated living-room kiosk display running WebKitGTK fullscreen alongside Recall's offline-capable Express backend (`RECALL_ROLE=kiosk`) and USB HID NFC card reader.

## Architecture

| Layer | Role |
| --- | --- |
| `frontend/` | Shared React + Vite UI (display + workspace). Built once via `npm run frontend:build:desktop`. |
| `backend/` | Express API + Supabase trust boundary + disk/RAM offline media cache. When `RECALL_STATIC_DIR` is set, serves `frontend/dist` from the same origin (`http://localhost:4000`) so `httpOnly SameSite=Strict` cookies work natively in WKWebView and WebKitGTK without weakening security. |
| `desktop/` | Tauri v2 Rust shell (`desktop/src-tauri/`) supporting standard macOS desktop mode and fullscreen borderless `--kiosk` mode for Raspberry Pi. |
| `pi/` | Systemd units (`recall-backend.service`, `recall-kiosk.service`) and Raspberry Pi OS 64-bit installer (`pi/install-pi.sh`). |

## macOS Development & Build

### Run in desktop dev mode
Start the backend and frontend dev servers (`npm run dev`), then launch the native macOS window:

```bash
npm run desktop:dev
```

### Build a native macOS `.app` and `.dmg`

```bash
npm run desktop:build
```

Outputs:
- `desktop/src-tauri/target/release/bundle/macos/Recall.app`
- `desktop/src-tauri/target/release/bundle/dmg/Recall_1.0.0_aarch64.dmg`

### Launch flags & environment variables

| Option | Effect |
| --- | --- |
| `--kiosk` or `RECALL_KIOSK=1` | Launches fullscreen, borderless, always-on-top kiosk mode (used on Raspberry Pi). |
| `--admin` | Opens directly to `/admin` (family workspace). |
| `--url <origin>` or `RECALL_APP_URL=<origin>` | Points the native shell at a specific Recall server (default: `http://localhost:4000`, or `https://recall.family` for cloud). |

## Raspberry Pi (ARM64) Deployment

On a Raspberry Pi 4 or 5 running **Raspberry Pi OS 64-bit**:

```bash
chmod +x pi/install-pi.sh
./pi/install-pi.sh
```

The installer builds the backend, frontend, and native ARM64 `.deb` package (`npm run pi:build`), installs `recall-backend.service` (with `RECALL_ROLE=kiosk` offline media prefetch and `RECALL_STATIC_DIR` same-origin serving), and registers `recall-kiosk.service` to boot directly into Christine's display. Any USB HID keyboard-emulating NFC reader works immediately with zero extra drivers.
