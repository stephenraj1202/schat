#!/bin/bash

echo "=== SChat Installation Script ==="

# Install Redis
echo "Installing Redis..."
sudo apt update
sudo apt install -y redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server

# Install Node.js
echo "Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install Nginx
echo "Installing Nginx..."
sudo apt install -y nginx

# Setup MySQL Database
echo "Setting up MySQL database..."
sudo mysql < /opt/schat/setup.sql

# Build Backend
echo "Building Go backend..."
cd /opt/schat
go mod download
go build -o schat-server main.go

# Build Frontend
echo "Building React frontend..."
cd /opt/schat/frontend
npm install
npm run build

# Setup Nginx
echo "Configuring Nginx..."
sudo cp /opt/schat/nginx.conf /etc/nginx/sites-available/schat
sudo ln -sf /etc/nginx/sites-available/schat /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Create systemd service
echo "Creating systemd service..."
sudo tee /etc/systemd/system/schat.service > /dev/null <<EOF
[Unit]
Description=SChat Server
After=network.target mysql.service redis.service

[Service]
Type=simple
User=$USER
WorkingDirectory=/opt/schat
ExecStart=/opt/schat/schat-server
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable schat
sudo systemctl start schat

echo "=== Installation Complete ==="
echo "Please update config.ini with your settings"
echo "Generate SSL certificates and update nginx.conf"
echo "Access the application at https://schat.datapilot.co.in"
