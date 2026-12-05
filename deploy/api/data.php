<?php
// api/data.php  — read-only data endpoint
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');

require_once '../includes/config.php';
require_once '../includes/auth.php';

if (!isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

$action = $_GET['action'] ?? '';
$user   = getUser();

switch ($action) {

    case 'dashboard':
        requireAdmin();
        $stats = [];
        $stats['total_types']      = $pdo->query("SELECT COUNT(*) FROM inventory")->fetchColumn();
        $stats['total_qty']        = (int)$pdo->query("SELECT SUM(total_qty) FROM inventory")->fetchColumn();
        $stats['available_qty']    = (int)$pdo->query("SELECT SUM(available_qty) FROM inventory")->fetchColumn();
        $stats['pending_requests'] = (int)$pdo->query("SELECT COUNT(*) FROM requests WHERE status='pending'")->fetchColumn();

        $top = $pdo->query("
            SELECT i.name, SUM(r.quantity) as total_requested
            FROM requests r JOIN inventory i ON r.item_id=i.id
            GROUP BY i.id ORDER BY total_requested DESC LIMIT 5
        ")->fetchAll();

        $logs = $pdo->query("
            SELECT l.*, u.full_name FROM logs l JOIN users u ON l.user_id=u.id
            ORDER BY l.timestamp DESC LIMIT 10
        ")->fetchAll();

        echo json_encode(['stats' => $stats, 'top_items' => $top, 'recent_logs' => $logs]);
        break;

    case 'inventory':
        $rows = $pdo->query("SELECT * FROM inventory ORDER BY name ASC")->fetchAll();
        echo json_encode($rows);
        break;

    case 'available_items':
        $rows = $pdo->query("SELECT id, name, available_qty FROM inventory WHERE available_qty > 0 AND status='available' ORDER BY name")->fetchAll();
        echo json_encode($rows);
        break;

    case 'requests':
        if ($user['role'] === 'admin') {
            $rows = $pdo->query("
                SELECT r.*, i.name as item_name, u.full_name as requester_name
                FROM requests r JOIN inventory i ON r.item_id=i.id JOIN users u ON r.user_id=u.id
                ORDER BY r.request_date DESC
            ")->fetchAll();
        } else {
            $stmt = $pdo->prepare("
                SELECT r.*, i.name as item_name, u.full_name as requester_name
                FROM requests r JOIN inventory i ON r.item_id=i.id JOIN users u ON r.user_id=u.id
                WHERE r.user_id=? ORDER BY r.request_date DESC
            ");
            $stmt->execute([$user['id']]);
            $rows = $stmt->fetchAll();
        }
        echo json_encode($rows);
        break;

    case 'logs':
        requireAdmin();
        $page   = max(1, (int)($_GET['page'] ?? 1));
        $limit  = 20;
        $offset = ($page - 1) * $limit;
        $total  = (int)$pdo->query("SELECT COUNT(*) FROM logs")->fetchColumn();
        $stmt   = $pdo->prepare("
            SELECT l.*, u.full_name, u.role FROM logs l JOIN users u ON l.user_id=u.id
            ORDER BY l.timestamp DESC LIMIT :lim OFFSET :off
        ");
        $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':off', $offset, PDO::PARAM_INT);
        $stmt->execute();
        echo json_encode(['logs' => $stmt->fetchAll(), 'total_pages' => ceil($total / $limit)]);
        break;

    default:
        http_response_code(400);
        echo json_encode(['error' => 'Unknown action']);
}

function requireAdmin() {
    global $user;
    if ($user['role'] !== 'admin') {
        http_response_code(403);
        echo json_encode(['error' => 'Forbidden']);
        exit();
    }
}
?>
