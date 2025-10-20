#!/usr/bin/env bash
# Deploy RustDash on fresh Ubuntu 22.04/24.04
set -euo pipefail

if [[ $EUID -ne 0 ]]; then echo "Please run as root (sudo)"; exit 1; fi

REPO_URL="${REPO_URL:-https://github.com/YOUR_GITHUB_REPO.git}"
DOMAIN="${DOMAIN:-your.domain}"
EMAIL="${EMAIL:-admin@example.com}"

apt-get update
apt-get install -y curl git ufw nginx software-properties-common unzip python3-certbot-nginx

# Node LTS
if ! command -v node &>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
  apt-get install -y nodejs build-essential
fi

# App user
id -u rustdash &>/dev/null || useradd -m -s /bin/bash rustdash
mkdir -p /var/lib/rustdash
chown -R rustdash:rustdash /var/lib/rustdash

# Clone app
if [[ ! -d /opt/rustdash-app ]]; then
  git clone "$REPO_URL" /opt/rustdash-app
fi

# Env
cp /opt/rustdash-app/backend/.env.example /opt/rustdash-app/backend/.env
sed -i "s/COOKIE_DOMAIN=.*/COOKIE_DOMAIN=${DOMAIN}/" /opt/rustdash-app/backend/.env

# Build backend & frontend
sudo -u rustdash bash -c "cd /opt/rustdash-app/backend && npm ci && npm run build"
sudo -u rustdash bash -c "cd /opt/rustdash-app/frontend && npm ci && npm run build"

# Systemd
cp /opt/rustdash-app/systemd/rustdash-backend.service /etc/systemd/system/rustdash-backend.service
cp /opt/rustdash-app/systemd/rust-server.service /etc/systemd/system/rust-server.service
systemctl daemon-reload
systemctl enable --now rustdash-backend
systemctl enable rust-server

# Nginx + HTTPS
mkdir -p /var/www/certbot
cp /opt/rustdash-app/nginx/rustdash.conf /etc/nginx/sites-available/rustdash.conf
sed -i "s/YOUR_DOMAIN/${DOMAIN}/g" /etc/nginx/sites-available/rustdash.conf
ln -sf /etc/nginx/sites-available/rustdash.conf /etc/nginx/sites-enabled/rustdash.conf
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# Obtain cert
certbot --nginx -d "${DOMAIN}" --non-interactive --agree-tos -m "${EMAIL}" || true
nginx -t && systemctl reload nginx

# Firewall
ufw allow OpenSSH || true
ufw allow 80/tcp || true
ufw allow 443/tcp || true
yes | ufw enable || true

echo "Deployment complete. Visit: https://${DOMAIN}"
