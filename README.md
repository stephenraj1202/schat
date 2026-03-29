# 💬 SChat - Real-Time Chat Application

A modern, real-time chat application built with Go (Backend) and React (Frontend) featuring WebSocket communication, emoji support, and a beautiful GitHub-inspired dark theme.

![SChat](https://img.shields.io/badge/SChat-v1.0-blue)
![Go](https://img.shields.io/badge/Go-1.21+-00ADD8?logo=go)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react)
![WebSocket](https://img.shields.io/badge/WebSocket-Enabled-green)

## ✨ Features

### 🚀 Real-Time Messaging
- **Instant message delivery** via WebSocket
- **Live updates** without page refresh
- **Auto-reconnection** on connection loss
- **Optimistic UI** for immediate feedback

### 🎨 Modern UI
- **GitHub Dark Theme** - Professional and easy on the eyes
- **Emoji Picker** - Full emoji support with dark theme
- **Responsive Design** - Works on all devices
- **Material-UI Components** - Clean and modern interface

### 💬 Chat Features
- **Direct Messages** - One-on-one conversations
- **Group Chats** - Create and manage groups
- **Online Status** - See who's online
- **Message History** - Persistent message storage
- **User Search** - Find users quickly

### 🔐 Security
- **JWT Authentication** - Secure token-based auth
- **Password Encryption** - Bcrypt hashing
- **Message Encryption** - End-to-end encryption support
- **Email Validation** - @smail.com domain restriction

## 🛠️ Tech Stack

### Backend
- **Go** - High-performance backend
- **Gin** - Web framework
- **Gorilla WebSocket** - Real-time communication
- **GORM** - ORM for database operations
- **MySQL** - Database
- **Redis** - Caching (optional)
- **JWT** - Authentication

### Frontend
- **React** - UI library
- **Material-UI** - Component library
- **Emoji Picker React** - Emoji support
- **Axios** - HTTP client
- **React Router** - Navigation
- **WebSocket API** - Real-time updates

### Infrastructure
- **Nginx** - Reverse proxy
- **Systemd** - Service management
- **SSL/TLS** - Secure connections

## 📦 Installation

### Prerequisites
- Go 1.21+
- Node.js 18+
- MySQL 8+
- Nginx

### Backend Setup

```bash
# Clone repository
git clone https://github.com/stephenraj1202/schat.git
cd schat

# Install Go dependencies
go mod download

# Configure database
cp config.ini.example config.ini
# Edit config.ini with your database credentials

# Run database migrations
mysql -u root -p < setup.sql

# Build backend
go build -o schat-server

# Run server
./schat-server
```

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Build for production
npm run build

# Or run development server
npm start
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /opt/schat/frontend/build;
        try_files $uri /index.html;
    }

    location /api {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

## 🚀 Quick Start

### Using Docker (Coming Soon)

```bash
docker-compose up -d
```

### Manual Setup

1. **Setup Database:**
   ```bash
   mysql -u root -p < setup.sql
   ```

2. **Configure Application:**
   ```bash
   cp config.ini.example config.ini
   # Edit config.ini
   ```

3. **Start Backend:**
   ```bash
   ./schat-server
   ```

4. **Start Frontend:**
   ```bash
   cd frontend && npm start
   ```

5. **Access Application:**
   ```
   http://localhost:3000
   ```

## 📖 API Documentation

### Authentication

#### Register
```http
POST /api/register
Content-Type: application/json

{
  "email": "user@smail.com",
  "name": "John Doe",
  "password": "password123"
}
```

#### Login
```http
POST /api/login
Content-Type: application/json

{
  "email": "user@smail.com",
  "password": "password123"
}
```

### Messages

#### Send Message
```http
POST /api/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "receiver_id": 2,
  "content": "Hello!",
  "type": "text"
}
```

#### Get Messages
```http
GET /api/messages?receiver_id=2
Authorization: Bearer <token>
```

### WebSocket

```javascript
const ws = new WebSocket('wss://your-domain.com/api/ws?token=YOUR_JWT_TOKEN');

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  console.log('Received:', message);
};
```

## 🎨 UI Screenshots

### Login Page
- Clean, modern login interface
- Email validation
- Password visibility toggle

### Chat Interface
- GitHub dark theme
- Real-time message updates
- Emoji picker
- User avatars
- Online status indicators

### Group Chat
- Create and manage groups
- Add/remove members
- Group message broadcasting

## 🔧 Configuration

### Environment Variables

```ini
[database]
host = localhost
port = 3306
user = schat_user
password = your_password
dbname = schat_db

[server]
port = 8080
jwt_secret = your_secret_key

[redis]
host = localhost
port = 6379
```

## 📝 Features in Detail

### Real-Time Messaging
- WebSocket connection with auto-reconnect
- Message broadcasting to sender and receiver
- Optimistic UI updates
- Message delivery confirmation

### Emoji Support
- Full emoji library
- Dark theme emoji picker
- Click to insert
- Search emojis

### User Management
- User registration with email validation
- Secure password hashing
- JWT token authentication
- Online/offline status

### Group Chat
- Create groups with multiple members
- Group message broadcasting
- Member management
- Group avatars

## 🐛 Troubleshooting

### WebSocket Connection Issues
```bash
# Check if WebSocket is accessible
curl -I https://your-domain.com/api/ws?token=YOUR_TOKEN

# Check server logs
journalctl -u schat -f
```

### Database Connection Issues
```bash
# Test database connection
mysql -u schat_user -p schat_db

# Check database status
systemctl status mysql
```

### Build Issues
```bash
# Clear Go cache
go clean -cache

# Clear npm cache
npm cache clean --force
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Stephen Raj**
- Email: stephenraj1202@smail.com
- GitHub: [@stephenraj1202](https://github.com/stephenraj1202)

## 🙏 Acknowledgments

- Material-UI for the component library
- Gorilla WebSocket for WebSocket support
- Gin framework for the backend
- React team for the amazing frontend library

## 📞 Support

For support, email stephenraj1202@smail.com or open an issue on GitHub.

---

**Made with ❤️ by Stephen Raj**
