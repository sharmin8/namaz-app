-- =============================================
-- NAMAZ TRACKER - Database Schema
-- MySQL / MariaDB
-- =============================================

CREATE DATABASE IF NOT EXISTS namaz_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE namaz_tracker;

-- =============================================
-- TABLE: users
-- =============================================
CREATE TABLE IF NOT EXISTS users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    full_name     VARCHAR(100)        NOT NULL,
    email         VARCHAR(150)        NOT NULL UNIQUE,
    password      VARCHAR(255)        NOT NULL,   -- bcrypt hashed
    gender        ENUM('male','female') NOT NULL,
    created_at    TIMESTAMP           DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP           DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- TABLE: prayer_logs
-- Stores each prayer attempt per day per user
-- =============================================
CREATE TABLE IF NOT EXISTS prayer_logs (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT                 NOT NULL,
    prayer_date   DATE                NOT NULL,
    prayer_name   ENUM('fajr','dhuhr','asr','maghrib','isha') NOT NULL,
    status        ENUM('done','missed','menstruation') NOT NULL DEFAULT 'missed',
    created_at    TIMESTAMP           DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP           DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY unique_prayer (user_id, prayer_date, prayer_name),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- TABLE: menstruation_cycles
-- Stores menstruation cycle start date + duration
-- =============================================
CREATE TABLE IF NOT EXISTS menstruation_cycles (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT                 NOT NULL,
    start_date    DATE                NOT NULL,
    duration_days TINYINT UNSIGNED    NOT NULL DEFAULT 5,  -- 1 to 10
    created_at    TIMESTAMP           DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- TABLE: bookmarks
-- Stores Quran ayah & Dua bookmarks
-- =============================================
CREATE TABLE IF NOT EXISTS bookmarks (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT                 NOT NULL,
    type          ENUM('quran','dua') NOT NULL,
    reference     VARCHAR(50)         NOT NULL,  -- e.g. "1:3" for Surah 1 Ayah 3 / dua title
    created_at    TIMESTAMP           DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_bookmark (user_id, type, reference),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Sample test user (password = "test1234")
-- =============================================
INSERT INTO users (full_name, email, password, gender) VALUES
('Ahmed Test', 'ahmed@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'male'),
('Fatima Test', 'fatima@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'female');
