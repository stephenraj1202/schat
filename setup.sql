CREATE DATABASE IF NOT EXISTS schat_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'schat_user'@'localhost' IDENTIFIED BY 'your_db_password';
GRANT ALL PRIVILEGES ON schat_db.* TO 'schat_user'@'localhost';
FLUSH PRIVILEGES;

USE schat_db;
