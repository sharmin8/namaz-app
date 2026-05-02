<?php
// =============================================
// prayer.php  — Prayer log & Menstruation API
// =============================================

require_once 'config.php';
$user   = requireLogin();
$action = $_POST['action'] ?? $_GET['action'] ?? '';
$db     = getDB();

switch ($action) {

    // ------------------------------------------
    // GET today's prayer status
    // ------------------------------------------
    case 'get_today':
        $today = date('Y-m-d');
        $stmt  = $db->prepare(
            'SELECT prayer_name, status FROM prayer_logs
             WHERE user_id = ? AND prayer_date = ?'
        );
        $stmt->execute([$user['id'], $today]);
        $rows = $stmt->fetchAll();

        $prayers = ['fajr' => null, 'dhuhr' => null, 'asr' => null, 'maghrib' => null, 'isha' => null];
        foreach ($rows as $r) $prayers[$r['prayer_name']] = $r['status'];

        // Check active menstruation
        $mens  = getActiveMenstruation($db, $user['id'], $today);

        jsonResponse(true, 'সফল।', [
            'prayers'      => $prayers,
            'menstruation' => $mens,
            'date'         => $today,
        ]);
        break;

    // ------------------------------------------
    // UPDATE / TOGGLE prayer status
    // ------------------------------------------
    case 'update_prayer':
        $prayer = $_POST['prayer'] ?? '';
        $status = $_POST['status'] ?? '';
        $date   = $_POST['date']   ?? date('Y-m-d');

        $validPrayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
        $validStatus  = ['done', 'missed', 'menstruation'];

        if (!in_array($prayer, $validPrayers)) jsonResponse(false, 'অবৈধ নামাজ।');
        if (!in_array($status, $validStatus))  jsonResponse(false, 'অবৈধ স্ট্যাটাস।');

        $stmt = $db->prepare(
            'INSERT INTO prayer_logs (user_id, prayer_date, prayer_name, status)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE status = VALUES(status), updated_at = NOW()'
        );
        $stmt->execute([$user['id'], $date, $prayer, $status]);

        jsonResponse(true, 'আপডেট সফল।');
        break;

    // ------------------------------------------
    // MARK ALL as menstruation for today
    // ------------------------------------------
    case 'mark_menstruation':
        $days      = intval($_POST['days'] ?? 0);
        $startDate = $_POST['start_date'] ?? date('Y-m-d');

        if ($user['gender'] !== 'female') jsonResponse(false, 'শুধু মহিলাদের জন্য।');
        if ($days < 1 || $days > 10) jsonResponse(false, 'দিনের সংখ্যা ১–১০ হতে হবে।');

        // Save cycle record
        $stmt = $db->prepare(
            'INSERT INTO menstruation_cycles (user_id, start_date, duration_days)
             VALUES (?, ?, ?)'
        );
        $stmt->execute([$user['id'], $startDate, $days]);

        // Mark all prayers for those days as menstruation
        $prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
        $stmt = $db->prepare(
            'INSERT INTO prayer_logs (user_id, prayer_date, prayer_name, status)
             VALUES (?, ?, ?, "menstruation")
             ON DUPLICATE KEY UPDATE status = "menstruation", updated_at = NOW()'
        );
        for ($i = 0; $i < $days; $i++) {
            $d = date('Y-m-d', strtotime($startDate . " +$i days"));
            foreach ($prayers as $p) {
                $stmt->execute([$user['id'], $d, $p]);
            }
        }

        jsonResponse(true, 'মাসিক সাইকেল সেভ হয়েছে।', ['days' => $days]);
        break;

    // ------------------------------------------
    // REMOVE menstruation (toggle off)
    // ------------------------------------------
    case 'remove_menstruation':
        $startDate = $_POST['start_date'] ?? date('Y-m-d');

        // Delete cycle record
        $stmt = $db->prepare(
            'DELETE FROM menstruation_cycles WHERE user_id = ? AND start_date = ?'
        );
        $stmt->execute([$user['id'], $startDate]);

        // Reset those prayer logs to "missed"
        $stmt = $db->prepare(
            'UPDATE prayer_logs SET status = "missed"
             WHERE user_id = ? AND prayer_date >= ?
             AND status = "menstruation"'
        );
        $stmt->execute([$user['id'], $startDate]);

        jsonResponse(true, 'মাসিক সাইকেল সরানো হয়েছে।');
        break;

    // ------------------------------------------
    // GET weekly stats
    // ------------------------------------------
    case 'get_stats':
        $from = date('Y-m-d', strtotime('-6 days'));
        $to   = date('Y-m-d');

        $stmt = $db->prepare(
            'SELECT prayer_date, prayer_name, status
             FROM prayer_logs
             WHERE user_id = ? AND prayer_date BETWEEN ? AND ?
             ORDER BY prayer_date ASC'
        );
        $stmt->execute([$user['id'], $from, $to]);
        $logs = $stmt->fetchAll();

        // Count totals
        $done = 0; $missed = 0; $mens = 0;
        foreach ($logs as $l) {
            if ($l['status'] === 'done')           $done++;
            elseif ($l['status'] === 'missed')     $missed++;
            elseif ($l['status'] === 'menstruation') $mens++;
        }

        jsonResponse(true, 'সফল।', [
            'stats' => ['done' => $done, 'missed' => $missed, 'menstruation' => $mens],
            'logs'  => $logs,
        ]);
        break;

    default:
        jsonResponse(false, 'অজানা অনুরোধ।');
}

// =============================================
// Helper: Get active menstruation cycle
// =============================================
function getActiveMenstruation(PDO $db, int $userId, string $today): ?array {
    $stmt = $db->prepare(
        'SELECT *, DATE_ADD(start_date, INTERVAL duration_days DAY) AS end_date
         FROM menstruation_cycles
         WHERE user_id = ?
           AND start_date <= ?
           AND DATE_ADD(start_date, INTERVAL duration_days DAY) > ?
         ORDER BY start_date DESC
         LIMIT 1'
    );
    $stmt->execute([$userId, $today, $today]);
    return $stmt->fetch() ?: null;
}