<?php
require_once 'includes/header.php';

$isAdmin = ($currentUser['role'] === 'admin');

// Fetch inventory for dropdown (only items with qty > 0)
$inv_stmt = $pdo->query("SELECT id, name, available_qty FROM inventory WHERE available_qty > 0 AND status = 'available' ORDER BY name ASC");
$available_items = $inv_stmt->fetchAll();

// Fetch Requests based on role
if ($isAdmin) {
    // Admin sees all pending/approved
    $req_stmt = $pdo->query("
        SELECT r.*, i.name as item_name, u.full_name as requester_name 
        FROM requests r 
        JOIN inventory i ON r.item_id = i.id 
        JOIN users u ON r.user_id = u.id 
        ORDER BY r.request_date DESC
    ");
} else {
    // PM sees only their own requests
    $req_stmt = $pdo->prepare("
        SELECT r.*, i.name as item_name, u.full_name as requester_name 
        FROM requests r 
        JOIN inventory i ON r.item_id = i.id 
        JOIN users u ON r.user_id = u.id 
        WHERE r.user_id = ?
        ORDER BY r.request_date DESC
    ");
    $req_stmt->execute([$currentUser['id']]);
}
$requests = $req_stmt->fetchAll();
?>

<div class="top-header" style="margin-bottom: 1rem;">
    <h2 style="color: var(--primary);"><i class="fas fa-clipboard-list"></i> دورة الطلبات والموافقات</h2>
    <div>
        <?php if (!$isAdmin): ?>
            <button class="btn btn-primary" onclick="document.getElementById('requestModal').style.display='block'">
                <i class="fas fa-plus"></i> طلب سحب عهدة
            </button>
        <?php endif; ?>
    </div>
</div>

<div class="glass-panel table-container">
    <table>
        <thead>
            <tr>
                <th>م</th>
                <th>الأداة</th>
                <th>الكمية</th>
                <th>المشروع</th>
                <th>صاحب الطلب</th>
                <th>تاريخ الطلب</th>
                <th>تاريخ الإرجاع المتوقع</th>
                <th>الحالة</th>
                <?php if ($isAdmin): ?>
                <th>إجراءات</th>
                <?php endif; ?>
            </tr>
        </thead>
        <tbody>
            <?php if (count($requests) > 0): ?>
                <?php foreach ($requests as $index => $req): ?>
                    <tr>
                        <td><?= $index + 1 ?></td>
                        <td style="font-weight: 500;"><?= htmlspecialchars($req['item_name']) ?></td>
                        <td><?= $req['quantity'] ?></td>
                        <td><?= htmlspecialchars($req['project_name']) ?></td>
                        <td><?= htmlspecialchars($req['requester_name']) ?></td>
                        <td><?= date('Y-m-d', strtotime($req['request_date'])) ?></td>
                        <td><?= date('Y-m-d', strtotime($req['expected_return_date'])) ?></td>
                        <td>
                            <?php 
                                $statusClass = 'badge-warning';
                                $statusText = 'قيد المراجعة';
                                if ($req['status'] === 'approved') {
                                    $statusClass = 'badge-success';
                                    $statusText = 'مقبول (في عهدته)';
                                } elseif ($req['status'] === 'rejected') {
                                    $statusClass = 'badge-danger';
                                    $statusText = 'مرفوض';
                                } elseif ($req['status'] === 'returned') {
                                    $statusClass = 'badge-primary';
                                    $statusText = 'تم الإرجاع';
                                }
                            ?>
                            <span class="badge <?= $statusClass ?>"><?= $statusText ?></span>
                        </td>
                        <?php if ($isAdmin): ?>
                        <td>
                            <?php if ($req['status'] === 'pending'): ?>
                                <form method="POST" action="api/request_action.php" style="display:inline-block; margin-left:5px;">
                                    <input type="hidden" name="action" value="approve">
                                    <input type="hidden" name="request_id" value="<?= $req['id'] ?>">
                                    <button type="submit" class="btn btn-success" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;" title="قبول">
                                        <i class="fas fa-check"></i>
                                    </button>
                                </form>
                                <form method="POST" action="api/request_action.php" style="display:inline-block;">
                                    <input type="hidden" name="action" value="reject">
                                    <input type="hidden" name="request_id" value="<?= $req['id'] ?>">
                                    <button type="submit" class="btn btn-danger" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;" title="رفض">
                                        <i class="fas fa-times"></i>
                                    </button>
                                </form>
                            <?php elseif ($req['status'] === 'approved'): ?>
                                <form method="POST" action="api/request_action.php" style="display:inline-block;">
                                    <input type="hidden" name="action" value="return">
                                    <input type="hidden" name="request_id" value="<?= $req['id'] ?>">
                                    <button type="submit" class="btn btn-primary" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                                        تأكيد الإرجاع <i class="fas fa-undo"></i>
                                    </button>
                                </form>
                            <?php else: ?>
                                <span style="color:var(--text-muted); font-size:0.8rem;">لا يوجد إجراء</span>
                            <?php endif; ?>
                        </td>
                        <?php endif; ?>
                    </tr>
                <?php endforeach; ?>
            <?php else: ?>
                <tr>
                    <td colspan="<?= $isAdmin ? 9 : 8 ?>" style="text-align: center; color: var(--text-muted); padding: 2rem;">لا توجد طلبات.</td>
                </tr>
            <?php endif; ?>
        </tbody>
    </table>
</div>

<?php if (!$isAdmin): ?>
<!-- Request Modal -->
<div id="requestModal" style="display:none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; justify-content: center; align-items: center;">
    <div class="glass-panel" style="width: 100%; max-width: 500px; padding: 2rem; position: relative; margin: 10vh auto; max-height: 80vh; overflow-y: auto;">
        <button onclick="document.getElementById('requestModal').style.display='none'" style="position: absolute; left: 1.5rem; top: 1.5rem; background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        <h3 style="margin-bottom: 1.5rem; color: var(--primary);">تقديم طلب سحب عهدة</h3>
        
        <form method="POST" action="api/request_action.php">
            <input type="hidden" name="action" value="create">
            
            <div class="form-group">
                <label>اختر الأداة</label>
                <select name="item_id" class="form-control" required>
                    <option value="">-- اختر من العهدة المتاحة --</option>
                    <?php foreach ($available_items as $item): ?>
                        <option value="<?= $item['id'] ?>"><?= htmlspecialchars($item['name']) ?> (متاح: <?= $item['available_qty'] ?>)</option>
                    <?php endforeach; ?>
                </select>
            </div>
            
            <div class="form-group">
                <label>الكمية المطلوبة</label>
                <input type="number" name="quantity" class="form-control" required min="1">
            </div>
            
            <div class="form-group">
                <label>اسم المشروع / الفعالية</label>
                <input type="text" name="project_name" class="form-control" required>
            </div>
            
            <div class="form-group">
                <label>تاريخ الإرجاع المتوقع</label>
                <input type="date" name="expected_return_date" class="form-control" required>
            </div>
            
            <div class="form-group">
                <label>سبب الاستخدام (اختياري)</label>
                <textarea name="reason" class="form-control" rows="2"></textarea>
            </div>
            
            <button type="submit" class="btn btn-primary" style="width: 100%;">إرسال الطلب</button>
        </form>
    </div>
</div>
<?php endif; ?>

<?php require_once 'includes/footer.php'; ?>
