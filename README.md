# SChat - Secure Team Communication Platform

## Features
- ✅ Email-based authentication (@smail.com domain only)
- ✅ One-to-one messaging with AES encryption
- ✅ Group chat functionality
- ✅ Real-time messaging via WebSocket
- ✅ Video meeting integration (Jitsi)
- ✅ JWT session management
- ✅ Redis caching
- ✅ MySQL database
- ✅ Colorful React UI with Material-UI
- ✅ Nginx reverse proxy configuration

## Tech Stack
**Backend:**
- Go (Gin framework)
- GORM (MySQL ORM)
- Redis
- WebSocket (Gorilla)
- AES-256 encryption
- JWT authentication

**Frontend:**
- React 18
- Material-UI
- Axios
- WebSocket client

## Installation

### Prerequisites
- Go 1.22+
- Node.js 20+
- MySQL 8.0+
- Redis
- Nginx

### Quick Setup
```bash
cd /opt/schat
chmod +x install.sh
./install.sh
```

### Manual Setup

1. **Configure Database**
```bash
sudo mysql < setup.sql
```

2. **Update config.ini**
Edit `/opt/schat/config.ini` with your settings:
- Database credentials
- SMTP settings
- AES encryption key (32 bytes)
- JWT secret key
- Redis configuration

3. **Build Backend**
```bash
cd /opt/schat
go mod download
go build -o schat-server main.go
```

4. **Build Frontend**
```bash
cd /opt/schat/frontend
npm install
npm run build
```

5. **Setup SSL Certificate**
```bash
sudo certbot --nginx -d schat.datapilot.co.in
```

6. **Configure Nginx**
```bash
sudo cp nginx.conf /etc/nginx/sites-available/schat
sudo ln -s /etc/nginx/sites-available/schat /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

7. **Start Application**
```bash
sudo systemctl start schat
sudo systemctl enable schat
```

## Configuration

### config.ini
- `allowed_domain`: Only users with this email domain can register
- `aes_key`: 32-byte key for message encryption
- `jwt_secret`: Secret key for JWT tokens
- `session_timeout`: Session timeout in seconds

### Environment Variables (Frontend)
Create `/opt/schat/frontend/.env`:
```
REACT_APP_API_URL=https://schat.datapilot.co.in/api
```

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login

### Users
- `GET /api/users` - Get all users
- `GET /api/users/search?email=` - Search users

### Messages
- `POST /api/messages` - Send message
- `GET /api/messages?receiver_id=` - Get direct messages
- `GET /api/messages?group_id=` - Get group messages
- `GET /api/conversations` - Get all conversations

### Groups
- `POST /api/groups` - Create group
- `GET /api/groups` - Get user's groups
- `GET /api/groups/:id/members` - Get group members
- `POST /api/groups/:id/members` - Add member to group

### Meetings
- `POST /api/meetings` - Create meeting
- `GET /api/meetings?group_id=` - Get meetings

### WebSocket
- `GET /api/ws` - WebSocket connection

## Security Features
- AES-256-GCM encryption for messages
- JWT-based authentication
- HTTPS only
- Domain-restricted registration
- Password hashing with bcrypt
- Session management with Redis

## Usage

1. Register with @smail.com email
2. Login to access chat interface
3. Search users by email to start conversation
4. Create groups for team communication
5. Start video meetings with one click
6. All messages are encrypted end-to-end

## Monitoring
```bash
# Check service status
sudo systemctl status schat

# View logs
sudo journalctl -u schat -f

# Check Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

## Troubleshooting

### Backend not starting
- Check config.ini settings
- Verify MySQL and Redis are running
- Check port 8080 is available

### Frontend not loading
- Ensure build completed successfully
- Check Nginx configuration
- Verify SSL certificates

### WebSocket connection failed
- Check Nginx WebSocket proxy settings
- Verify firewall allows WebSocket connections

## License
Proprietary - Internal Use Only
