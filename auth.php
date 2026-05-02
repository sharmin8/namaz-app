<?php
// =============================================
// auth.php  — Registration / Login / Logout
// POST requests only — returns JSON
// =============================================

require_once 'config.php';
startSession();

header('Content-Type: application/json; charset=utf-8');

$action = $_POST['action'] ?? $_GET['action'] ?? '';

switch ($action) {

    // ------------------------------------------
    // REGISTER
    // ------------------------------------------
    case 'register':
        $name   = trim($_POST['full_name'] ?? '');
        $email  = trim($_POST['email']     ?? '');
        $pass   = $_POST['password']       ?? '';
        $pass2  = $_POST['confirm_pass']   ?? '';
        $gender = $_POST['gender']         ?? '';

        // Validation
        if (empty($name))   jsonResponse(false, 'নাম লিখুন।');
        if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL))
            jsonResponse(false, 'সঠিক ইমেইল দিন।');
        if (strlen($pass) < 6)
            jsonResponse(false, 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
        if ($pass !== $pass2)
            jsonResponse(false, 'পাসওয়ার্ড দুটি মিলছে না।');
        if (!in_array($gender, ['male', 'female']))
            jsonResponse(false, 'লিঙ্গ নির্বাচন করুন।');

        $db = getDB();

        // Check duplicate email
        $stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
        $stmt->execute([$email]);
        if ($stmt->fetch()) jsonResponse(false, 'এই ইমেইলে আগে থেকে একাউন্ট আছে।');

        // Insert
        $hash = password_hash($pass, PASSWORD_BCRYPT);
        $stmt = $db->prepare(
            'INSERT INTO users (full_name, email, password, gender) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$name, $email, $hash, $gender]);
        $userId = $db->lastInsertId();

        // Auto-login after register
        $_SESSION['user_id']     = $userId;
        $_SESSION['user_name']   = $name;
        $_SESSION['user_email']  = $email;
        $_SESSION['user_gender'] = $gender;

        jsonResponse(true, 'রেজিস্ট্রেশন সফল!', [
            'user' => ['id' => $userId, 'name' => $name, 'email' => $email, 'gender' => $gender]
        ]);
        break;

    // ------------------------------------------
    // LOGIN
    // ------------------------------------------
    case 'login':
        $email = trim($_POST['email']    ?? '');
        $pass  = $_POST['password']      ?? '';

        if (empty($email) || empty($pass))
            jsonResponse(false, 'ইমেইল ও পাসওয়ার্ড দিন।');

        $db   = getDB();
        $stmt = $db->prepare('SELECT * FROM users WHERE email = ?');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($pass, $user['password']))
            jsonResponse(false, 'ইমেইল বা পাসওয়ার্ড ভুল।');

        // Set session
        $_SESSION['user_id']     = $user['id'];
        $_SESSION['user_name']   = $user['full_name'];
        $_SESSION['user_email']  = $user['email'];
        $_SESSION['user_gender'] = $user['gender'];

        jsonResponse(true, 'লগইন সফল!', [
            'user' => [
                'id'     => $user['id'],
                'name'   => $user['full_name'],
                'email'  => $user['email'],
                'gender' => $user['gender'],
            ]
        ]);
        break;

    // ------------------------------------------
    // LOGOUT
    // ------------------------------------------
    case 'logout':
        session_destroy();
        jsonResponse(true, 'লগআউট সফল।');
        break;

    // ------------------------------------------
    // CHECK SESSION (page load check)
    // ------------------------------------------
    case 'check':
        if (!empty($_SESSION['user_id'])) {
            jsonResponse(true, 'লগইন আছেন।', [
                'user' => [
                    'id'     => $_SESSION['user_id'],
                    'name'   => $_SESSION['user_name'],
                    'email'  => $_SESSION['user_email'],
                    'gender' => $_SESSION['user_gender'],
                ]
            ]);
        } else {
            jsonResponse(false, 'লগইন নেই।');
        }
        break;

    default:
        jsonResponse(false, 'অজানা অনুরোধ।');
}