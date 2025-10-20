#!/usr/bin/env bash
set -euo pipefail

if ! id rustdash &>/dev/null; then
  echo "User rustdash does not exist"
  exit 1
fi

sudo -u rustdash mkdir -p /opt/rustserver
sudo apt-get update
sudo apt-get install -y lib32gcc-s1
if ! command -v steamcmd &>/dev/null; then
  sudo apt-get install -y steamcmd
fi

/usr/games/steamcmd +force_install_dir /opt/rustserver +login anonymous +app_update 258550 validate +quit
echo "Rust server installed at /opt/rustserver"
