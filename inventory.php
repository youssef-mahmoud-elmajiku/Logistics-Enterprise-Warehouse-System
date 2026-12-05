<?php
require_once 'includes/header.php';

$search = $_GET['search'] ?? '';

if ($search) {
    $stmt = $pdo->prepare("SELECT * FROM inventory WHERE name LIKE ? ORDER BY name ASC");
    $stmt->execute(["%$search%"]);
} else {
    $stmt = $pdo->query("SELECT * FROM inventory ORDER BY name ASC");
}
$items = $stmt->fetchAll();
$isAdmin = ($currentUser['role'] === 'admin');
?>

<div class="top-header" style="margin-bottom: 1rem;">
    <h2 style="color: var(--primary);"><i class="fas fa-warehouse"></i> العهدة والمخزون الحي</h2>
    <div>
        <?php if ($isAdmin): ?>
            <button class="btn btn-primary" onclick="document.getElementById('addModal').style.display='block'">
                <i class="fas fa-plus"></i> إضافة عهدة جديدة
            </button>
        <?php endif; ?>
    </div>
</div>

<div class="glass-panel" style="padding: 1.5rem; margin-bottom: 2rem;">
    <form method="GET" action="inventory.php" style="display: flex; gap: 10px;">
        <input type="text" name="search" class="form-control" placeholder="ابحث باسم الأداة..." value="<?= htmlspecialchars($search) ?>" style="flex: 1;">
        <button type="submit" class="btn btn-primary"><i class="fas fa-search"></i> بحث</button>
        <?php if ($search): ?>
            <a href="inventory.php" class="btn" style="background: #E5E7EB; color: var(--text-main);"><i class="fas fa-times"></i> مسح</a>
        <?php endif; ?>
    </form>
</div>

<div class="glass-panel table-container">
    <table>
        <thead>
            <tr>
                <th>م</th>
                <th>اسم الأداة</th>
                <th>الوصف</th>
                <th>الكمية الكلية</th>
                <th>المتاح للسحب</th>
                <th>الحالة</th>
                <?php if ($isAdmin): ?>
                <th>إجراءات</th>
                <?php endif; ?>
            </tr>
        </thead>
        <tbody>
            <?php if (count($items) > 0): ?>
                <?php foreach ($items as $index => $item): ?>
                    <tr>
                        <td><?= $index + 1 ?></td>
                        <td style="font-weight: 500;"><?= htmlspecialchars($item['name']) ?></td>
                        <td style="color: var(--text-muted);"><?= htmlspecialchars($item['description']) ?></td>
                        <td><?= $item['total_qty'] ?></td>
                        <td style="font-weight: bold; color: <?= $item['available_qty'] > 0 ? 'var(--secondary)' : 'var(--danger)' ?>;">
                            <?= $item['available_qty'] ?>
                        </td>
                        <td>
                            <?php 
                                $statusClass = 'badge-success';
                                $statusText = 'متاح';
                                if ($item['status'] === 'maintenance') {
                                    $statusClass = 'badge-warning';
                                    $statusText = 'صيانة';
                                } elseif ($item['status'] === 'missing') {
                                    $statusClass = 'badge-danger';
                                    $statusText = 'مفقود';
                                }
                            ?>
                            <span class="badge <?= $statusClass ?>"><?= $statusText ?></span>
                        </td>
                        <?php if ($isAdmin): ?>
                        <td>
                            <button class="btn" style="padding: 0.5rem; background: #E5E7EB; color: var(--text-main);" onclick="editItem(<?= htmlspecialchars(json_encode($item)) ?>)">
                                <i class="fas fa-edit"></i>
                            </button>
                        </td>
                        <?php endif; ?>
                    </tr>
                <?php endforeach; ?>
            <?php else: ?>
                <tr>
                    <td colspan="<?= $isAdmin ? 7 : 6 ?>" style="text-align: center; color: var(--text-muted); padding: 2rem;">لا توجد عناصر في العهدة.</td>
                </tr>
            <?php endif; ?>
        </tbody>
    </table>
</div>

<?php if ($isAdmin): ?>
<!-- Add Modal -->
<div id="addModal" style="display:none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; justify-content: center; align-items: center;">
    <div class="glass-panel" style="width: 100%; max-width: 500px; padding: 2rem; position: relative; margin: 10vh auto;">
        <button onclick="document.getElementById('addModal').style.display='none'" style="position: absolute; left: 1.5rem; top: 1.5rem; background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        <h3 style="margin-bottom: 1.5rem; color: var(--primary);">إضافة عهدة جديدة</h3>
        
        <form method="POST" action="api/inventory_action.php">
            <input type="hidden" name="action" value="add">
            <div class="form-group">
                <label>اسم الأداة</label>
                <input type="text" name="name" class="form-control" required>
            </div>
            <div class="form-group">
                <label>الوصف</label>
                <textarea name="description" class="form-control" rows="3"></textarea>
            </div>
            <div class="form-group">
                <label>الكمية المتاحة (الإجمالي)</label>
                <input type="number" name="qty" class="form-control" required min="1">
            </div>
            <div class="form-group">
                <label>الحالة</label>
                <select name="status" class="form-control">
                    <option value="available">متاح للاستخدام</option>
                    <option value="maintenance">يحتاج صيانة</option>
                </select>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%;">حفظ وإضافة</button>
        </form>
    </div>
</div>

<!-- Edit Modal -->
<div id="editModal" style="display:none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; justify-content: center; align-items: center;">
    <div class="glass-panel" style="width: 100%; max-width: 500px; padding: 2rem; position: relative; margin: 10vh auto;">
        <button onclick="document.getElementById('editModal').style.display='none'" style="position: absolute; left: 1.5rem; top: 1.5rem; background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        <h3 style="margin-bottom: 1.5rem; color: var(--primary);">تعديل العهدة</h3>
        
        <form method="POST" action="api/inventory_action.php" id="editForm">
            <input type="hidden" name="action" value="update">
            <input type="hidden" name="id" id="edit_id">
            
            <div class="form-group">
                <label>اسم الأداة</label>
                <input type="text" name="name" id="edit_name" class="form-control" required>
            </div>
            <div class="form-group">
                <label>الوصف</label>
                <textarea name="description" id="edit_description" class="form-control" rows="3"></textarea>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div class="form-group">
                    <label>الكمية الكلية</label>
                    <input type="number" name="total_qty" id="edit_total_qty" class="form-control" required min="0">
                </div>
                <div class="form-group">
                    <label>المتاح حالياً</label>
                    <input type="number" name="available_qty" id="edit_available_qty" class="form-control" required min="0">
                </div>
            </div>
            <div class="form-group">
                <label>الحالة</label>
                <select name="status" id="edit_status" class="form-control">
                    <option value="available">متاح للاستخدام</option>
                    <option value="maintenance">يحتاج صيانة</option>
                    <option value="missing">مفقود</option>
                </select>
            </div>
            <div style="display: flex; gap: 10px; margin-top: 1rem;">
                <button type="submit" class="btn btn-primary" style="flex: 2;">حفظ التعديلات</button>
                <button type="button" class="btn btn-danger" style="flex: 1;" onclick="deleteItem()">حذف الأداة</button>
            </div>
        </form>
        
        <!-- Hidden delete form -->
        <form id="deleteForm" method="POST" action="api/inventory_action.php" style="display:none;">
            <input type="hidden" name="action" value="delete">
            <input type="hidden" name="id" id="delete_id">
        </form>
    </div>
</div>

<script>
function editItem(item) {
    document.getElementById('edit_id').value = item.id;
    document.getElementById('delete_id').value = item.id;
    document.getElementById('edit_name').value = item.name;
    document.getElementById('edit_description').value = item.description;
    document.getElementById('edit_total_qty').value = item.total_qty;
    document.getElementById('edit_available_qty').value = item.available_qty;
    document.getElementById('edit_status').value = item.status;
    document.getElementById('editModal').style.display = 'block';
}

function deleteItem() {
    if(confirm('هل أنت متأكد من حذف هذه الأداة نهائياً؟ لا يمكن التراجع عن هذه الخطوة.')) {
        document.getElementById('deleteForm').submit();
    }
}
</script>
<?php endif; ?>

<?php require_once 'includes/footer.php'; ?>
