#!/bin/bash

# Quick Setup Guide for SChat

echo "==================================="
echo "SChat Quick Setup Instructions"
echo "==================================="
echo ""

echo "1. UPDATE CONFIG.INI"
echo "   Edit /opt/schat/config.ini and update:"
echo "   - Database password"
echo "   - SMTP credentials"
echo "   - AES key (32 characters): $(openssl rand -base64 32 | head -c 32)"
echo "   - JWT secret: $(openssl rand -base64 64 | head -c 64)"
echo ""

echo "2. SETUP DATABASE"
echo "   Run: sudo mysql < /opt/schat/setup.sql"
echo "   Then update the password in setup.sql and config.ini"
echo ""

echo "3. INSTALL DEPENDENCIES"
echo "   Run: cd /opt/schat && ./install.sh"
echo ""

echo "4. SETUP SSL CERTIFICATE"
echo "   Option A - Let's Encrypt:"
echo "   sudo apt install certbot python3-certbot-nginx"
echo "   sudo certbot --nginx -d schat.datapilot.co.in"
echo ""
echo "   Option B - Self-signed (for testing):"
echo "   sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 \\"
echo "     -keyout /etc/ssl/private/schat.key \\"
echo "     -out /etc/ssl/certs/schat.crt"
echo ""

echo "5. CONFIGURE DNS"
echo "   Point schat.datapilot.co.in to your server IP"
echo ""

echo "6. START SERVICES"
echo "   sudo systemctl start schat"
echo "   sudo systemctl status schat"
echo ""

echo "7. ACCESS APPLICATION"
echo "   https://schat.datapilot.co.in"
echo ""

echo "==================================="
echo "Default Ports:"
echo "  - Backend: 8080"
echo "  - MySQL: 3306"
echo "  - Redis: 6379"
echo "  - Nginx: 80, 443"
echo "==================================="
