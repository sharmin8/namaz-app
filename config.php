<?php
// =============================================
// config.php  — Database & App Configuration
// =============================================

// --- Database ---
define('DB_HOST', 'localhost');
define('DB_USER', 'root');         // আপনার MySQL username
define('DB_PASS', 'Sharmin 12#');             // আপনার MySQL password
define('DB_NAME', 'namaz-app');
define('DB_CHARSET', 'utf8mb4');

// --- App ---
define('APP_NAME', 'NafsCare');
define('BASE_URL', 'http://localhost/namaz-app'); // আপনার সার্ভার URL

// --- Session ---
define('SESSION_NAME', 'namaz_session');
define('SESSION_LIFETIME', 86400); // 1 দিন (সেকেন্ড)

// =============================================
// Database Connection (PDO)
// =============================================
function getDB(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            http_response_code(500);
            die(json_encode(['success' => false, 'message' => 'Database সংযোগ ব্যর্থ।']));
        }
    }
    return $pdo;
}

// =============================================
// Session Start
// =============================================
function startSession(): void {
    if (session_status() === PHP_SESSION_NONE) {
        session_name(SESSION_NAME);
        session_set_cookie_params([
            'lifetime' => SESSION_LIFETIME,
            'path'     => '/',
            'secure'   => false,   // HTTPS হলে true করুন
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();
    }
}

// =============================================
// JSON Response Helper
// =============================================
function jsonResponse(bool $success, string $message, array $data = []): void {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => $success, 'message' => $message] + $data);
    exit;
}

// =============================================
// Auth Check Helper
// =============================================
function requireLogin(): array {
    startSession();
    if (empty($_SESSION['user_id'])) {
        jsonResponse(false, 'লগইন প্রয়োজন।', ['redirect' => 'index.html']);
    }
    return [
        'id'     => $_SESSION['user_id'],
        'name'   => $_SESSION['user_name'],
        'email'  => $_SESSION['user_email'],
        'gender' => $_SESSION['user_gender'],
    ];
}