#!/usr/bin/env bash
set -euo pipefail

# Recall — Raspberry Pi OS 64-bit (ARM64) Kiosk Installer
# Tested target: Raspberry Pi 4 / Pi 5 running Raspberry Pi OS (64-bit, Bookworm/Trixie)
#
# Installs system dependencies for Tauri v2 (WebKitGTK), builds the frontend,
# backend, and native ARM64 .deb package, and registers the systemd kiosk units.

INSTALL_DIR="${RECALL_INSTALL_DIR:-/opt/recall}"

echo "==> Installing system dependencies (WebKitGTK, GTK3, build tools)..."
sudo apt-get update
sudo apt-get install -y \
  build-essential \
  curl \
  libwebkit2gtk-4.1-dev \
  libgtk-3-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev \
  patchelf \
  libssl-dev \
  pkg-config

if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 22 ]; then
  echo "==> Please install Node.js 22+ (e.g. via NodeSource or nvm) before continuing."
  exit 1
fi

if ! command -v cargo >/dev/null 2>&1; then
  echo "==> Installing Rust toolchain via rustup..."
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
  # shellcheck disable=SC1091
  source "$HOME/.cargo/env"
fi

echo "==> Installing Recall dependencies..."
npm run setup

echo "==> Building backend..."
npm --prefix backend run build

echo "==> Building frontend + native ARM64 Tauri v2 package..."
npm run pi:build

DEB_FILE=$(find desktop/src-tauri/target/release/bundle/deb -name "*.deb" | head -n 1)
if [ -n "${DEB_FILE:-}" ]; then
  echo "==> Installing ${DEB_FILE}..."
  sudo dpkg -i "$DEB_FILE" || sudo apt-get install -f -y
fi

echo "==> Installing systemd services..."
sudo cp pi/recall-backend.service /etc/systemd/system/recall-backend.service
mkdir -p "$HOME/.config/systemd/user"
cp pi/recall-kiosk.service "$HOME/.config/systemd/user/recall-kiosk.service"

echo ""
echo "Setup complete."
echo "Next steps:"
echo "  1. Ensure ${INSTALL_DIR}/backend/.env contains your Supabase credentials and RECALL_KIOSK_ARCHIVE_ID."
echo "  2. Enable the backend:  sudo systemctl enable --now recall-backend"
echo "  3. Enable the kiosk UI: systemctl --user enable --now recall-kiosk"
echo "  4. Plug in your USB HID NFC reader — it emulates a keyboard and works with zero drivers."
