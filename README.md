# Rust Server Management Dashboard

A production-ready, full-stack dashboard to manage a Rust (Facepunch) dedicated server on Ubuntu Server (Proxmox VM).

**Stack**
- Frontend: React + Vite + TypeScript (served by Nginx)
- Backend: Node.js + Express + TypeScript, SQLite (better-sqlite3)
- Scheduler: node-cron (interval & specific times), forced wipe handler (first Thursday monthly, 19:00 UTC)
- Auth: JWT (HttpOnly cookies), bcrypt password hashing
- Reverse Proxy: Nginx + Let's Encrypt (certbot)
- Systemd services for backend and Rust server

## Features
- Secure login; all pages protected after auth
- Dashboard: status, player count/max, start/stop/restart
- Scheduler: interval restarts, specific-time restarts, combined; map wipe; map+bp wipe; auto-schedule Facepunch forced wipe (first Thursday monthly @ 19:00 UTC)
- Configuration: edit Rust server vars and ports; persist to JSON; regenerate startup args
- Plugins: manage Oxide/uMod plugins (upload, list, enable/disable via folder move, delete)
- Advanced: manual map/blueprint wipe; force restarts
- File Explorer: tree, view/edit text files under server dir
- Install flow: if server not installed -> hidden install page with one-button setup + progress

## Production layout
- Backend runs as `rustdash` Linux user under systemd (`rustdash-backend.service`)
- Rust server runs via `rust-server.service` with controlled start/stop/update
- Nginx serves frontend build and reverse proxies `/api` to backend
- Data directories:
  - `/opt/rustserver`            — Rust server install dir (SteamCMD install target)
  - `/opt/rustserver-data`       — Config, wipes, backups, plugins disabled, etc.
  - `/var/lib/rustdash`          — App state (SQLite DB, logs, config JSON)

---

## Quick Start (Local Dev)
```bash
# Backend
cd backend
cp .env.example .env
# Adjust values then
npm i
npm run dev

# Frontend
cd frontend
npm i
npm run dev
```

You will need a valid JWT secret in backend `.env` and an initial admin password.

---

## Deployment (Fresh Ubuntu Server 22.04/24.04)
Assumes you have a DNS A record pointing your domain to the VM public IP.

### One-liner
Replace `YOUR_GITHUB_REPO` with your repo URL (after you push this project).

```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/YOUR_GITHUB_REPO/main/deploy.sh)"
```

> Tip: Until you push to GitHub, copy this repo to your server and run `sudo ./deploy.sh`.

### What deploy.sh does
- Installs Node.js LTS, Nginx, Git, Certbot, build tools
- Creates `rustdash` user and directories with secure permissions
- Clones your GitHub repo to `/opt/rustdash-app`
- Builds frontend and backend
- Configures systemd services
- Configures Nginx with HTTPS via Let's Encrypt
- Starts everything

---

## Forced Wipe Logic
Facepunch forced wipes usually occur the **first Thursday of each month at 19:00 UTC**. The scheduler computes that date monthly and, if enabled, will schedule an automatic **map + blueprint wipe** and a server update/restart at that time.

> Note: If Facepunch schedules an atypical forced wipe, update the date in the Scheduler page.

---

## Maintenance
- `sudo systemctl status rustdash-backend`
- `sudo systemctl status rust-server`
- `sudo journalctl -u rustdash-backend -f`
- `sudo journalctl -u rust-server -f`
- Update app: `cd /opt/rustdash-app && sudo -u rustdash git pull && sudo ./scripts/rebuild.sh`
- Backups: DB & config in `/var/lib/rustdash`

---

## Security Defaults
- Backend only listens on localhost; Nginx reverse proxies
- JWT in HttpOnly+Secure cookies; CSRF protected via same-site and anti-CSRF header
- File explorer limited to server root; rejects binary writes by default
- Uploads use size/type checks
