<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

require_once '../includes/config.php';
require_once '../includes/auth.php';

if (!isLoggedIn()) { http_response_code(401); echo json_encode(['success' => false]); exit(); }

$input  = json_decode(file_get_contents('php://input'), true) ?: [];
$action = $input['action'] ?? '';
$user   = getUser();

if ($action === 'create' && $user['role'] === 'project_manager') {
    $item_id              = (int)($input['item_id'] ?? 0);
    $quantity             = (int)($input['quantity'] ?? 0);
    $project_name         = trim($input['project_name'] ?? '');
    $expected_return_date = $input['expected_return_date'] ?? '';
    $reason               = trim($input['reason'] ?? '');

    $stmt = $pdo->prepare("SELECT available_qty, name FROM inventory WHERE id=?");
    $stmt->execute([$item_id]);
    $item = $stmt->fetch();

    if ($item && $quantity > 0 && $quantity <= $item['available_qty']) {
        $pdo->prepare("INSERT INTO requests (user_id, item_id, quantity, project_name, expected_return_date, reason, status) VALUES (?,?,?,?,?,?,'pending')")
            ->execute([$user['id'], $item_id, $quantity, $project_name, $expected_return_date, $reason]);
        $pdo->prepare("INSERT INTO logs (user_id, action, details) VALUES (?,?,?)")
            ->execute([$user['id'], 'تقديم طلب سحب', "طلب $quantity من {$item['name']} لمشروع $project_name"]);
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'الكمية المطلوبة غير متاحة']);
    }
} elseif ($user['role'] === 'admin') {
    $request_id = (int)($input['request_id'] ?? 0);
    $stmt = $pdo->prepare("SELECT r.*, i.name as item_name FROM requests r JOIN inventory i ON r.item_id=i.id WHERE r.id=?");
    $stmt->execute([$request_id]);
    $req = $stmt->fetch();

    if (!$req) { echo json_encode(['success' => false, 'message' => 'طلب غير موجود']); exit(); }

    if ($action === 'approve' && $req['status'] === 'pending') {
        $pdo->prepare("UPDATE inventory SET available_qty=available_qty-? WHERE id=?")->execute([$req['quantity'], $req['item_id']]);
        $pdo->prepare("UPDATE requests SET status='approved' WHERE id=?")->execute([$request_id]);
        $pdo->prepare("INSERT INTO logs (user_id, action, details) VALUES (?,?,?)")
            ->execute([$user['id'], 'الموافقة على طلب', "تم الموافقة على طلب رقم $request_id ({$req['quantity']} {$req['item_name']})"]);
        echo json_encode(['success' => true]);

    } elseif ($action === 'reject' && $req['status'] === 'pending') {
        $pdo->prepare("UPDATE requests SET status='rejected' WHERE id=?")->execute([$request_id]);
        $pdo->prepare("INSERT INTO logs (user_id, action, details) VALUES (?,?,?)")
            ->execute([$user['id'], 'رفض طلب', "تم رفض طلب رقم $request_id"]);
        echo json_encode(['success' => true]);

    } elseif ($action === 'return' && $req['status'] === 'approved') {
        $pdo->prepare("UPDATE inventory SET available_qty=available_qty+? WHERE id=?")->execute([$req['quantity'], $req['item_id']]);
        $pdo->prepare("UPDATE requests SET status='returned', actual_return_date=NOW() WHERE id=?")->execute([$request_id]);
        $pdo->prepare("INSERT INTO logs (user_id, action, details) VALUES (?,?,?)")
            ->execute([$user['id'], 'استلام عهدة', "تم استرجاع {$req['quantity']} من {$req['item_name']} لطلب رقم $request_id"]);
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'إجراء غير مصرح']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'غير مصرح']);
}
?>
