<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

require_once '../includes/config.php';
require_once '../includes/auth.php';

if (!isLoggedIn() || getUser()['role'] !== 'admin') {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'غير مصرح']);
    exit();
}

$input  = json_decode(file_get_contents('php://input'), true) ?: [];
$action = $input['action'] ?? '';
$userId = getUser()['id'];

if ($action === 'add') {
    $name        = trim($input['name'] ?? '');
    $description = trim($input['description'] ?? '');
    $qty         = max(0, (int)($input['qty'] ?? 0));
    $status      = $input['status'] ?? 'available';
    if ($name && $qty >= 0) {
        $pdo->prepare("INSERT INTO inventory (name, description, total_qty, available_qty, status) VALUES (?,?,?,?,?)")
            ->execute([$name, $description, $qty, $qty, $status]);
        $pdo->prepare("INSERT INTO logs (user_id, action, details) VALUES (?,?,?)")
            ->execute([$userId, 'إضافة عهدة جديدة', "تم إضافة $qty من $name"]);
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'بيانات ناقصة']);
    }
} elseif ($action === 'update') {
    $id          = (int)($input['id'] ?? 0);
    $name        = trim($input['name'] ?? '');
    $description = trim($input['description'] ?? '');
    $total_qty   = max(0, (int)($input['total_qty'] ?? 0));
    $available   = max(0, (int)($input['available_qty'] ?? 0));
    $status      = $input['status'] ?? 'available';
    if ($id && $name) {
        $pdo->prepare("UPDATE inventory SET name=?,description=?,total_qty=?,available_qty=?,status=? WHERE id=?")
            ->execute([$name, $description, $total_qty, $available, $status, $id]);
        $pdo->prepare("INSERT INTO logs (user_id, action, details) VALUES (?,?,?)")
            ->execute([$userId, 'تحديث عهدة', "تم تحديث بيانات $name"]);
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false]);
    }
} elseif ($action === 'delete') {
    $id = (int)($input['id'] ?? 0);
    if ($id) {
        $stmt = $pdo->prepare("SELECT name FROM inventory WHERE id=?");
        $stmt->execute([$id]);
        $item = $stmt->fetch();
        if ($item) {
            $pdo->prepare("DELETE FROM inventory WHERE id=?")->execute([$id]);
            $pdo->prepare("INSERT INTO logs (user_id, action, details) VALUES (?,?,?)")
                ->execute([$userId, 'حذف عهدة', "تم حذف {$item['name']}"]);
            echo json_encode(['success' => true]);
        }
    }
} else {
    echo json_encode(['success' => false, 'message' => 'إجراء غير معروف']);
}
?>
