-- ============================================================
-- Run this in MySQL Workbench (your A_connect connection)
-- File -> Open SQL Script -> setup_mysql.sql -> Execute (⚡)
-- ============================================================

CREATE DATABASE IF NOT EXISTS team_task_manager
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Fix root access for Django (empty password, same as Workbench)
ALTER USER 'root'@'localhost' IDENTIFIED BY '';
CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY '';
GRANT ALL PRIVILEGES ON team_task_manager.* TO 'root'@'localhost';
GRANT ALL PRIVILEGES ON team_task_manager.* TO 'root'@'127.0.0.1';
FLUSH PRIVILEGES;

-- If the above fails (MySQL 8+ may block empty passwords), use this instead:
-- ALTER USER 'root'@'localhost' IDENTIFIED BY 'root';
-- CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY 'root';
-- FLUSH PRIVILEGES;
-- Then set DB_PASSWORD=root in backend/.env
