#!/usr/bin/env bash
set -euo pipefail
cd /opt/rustdash-app/backend
npm ci
npm run build
cd /opt/rustdash-app/frontend
npm ci
npm run build
sudo systemctl restart rustdash-backend
