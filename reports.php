<?php
require_once 'includes/header.php';
requireAdmin();

// Pagination setup
$page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
$limit = 20;
$offset = ($page - 1) * $limit;

// Fetch total count for pagination
$stmt_count = $pdo->query("SELECT COUNT(*) FROM logs");
$total_logs = $stmt_count->fetchColumn();
$total_pages = ceil($total_logs / $limit);

// Fetch logs
$stmt = $pdo->prepare("
    SELECT l.*, u.full_name, u.role 
    FROM logs l 
    JOIN users u ON l.user_id = u.id 
    ORDER BY l.timestamp DESC 
    LIMIT :limit OFFSET :offset
");
$stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
$stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();
$logs = $stmt->fetchAll();
?>

<div class="top-header" style="margin-bottom: 1rem;">
    <h2 style="color: var(--primary);"><i class="fas fa-history"></i> التقارير وتتبع المسار</h2>
</div>

<div class="glass-panel table-container">
    <table>
        <thead>
            <tr>
                <th>م</th>
                <th>التاريخ والوقت</th>
                <th>المستخدم</th>
                <th>الدور</th>
                <th>الإجراء</th>
                <th>التفاصيل</th>
            </tr>
        </thead>
        <tbody>
            <?php if (count($logs) > 0): ?>
                <?php foreach ($logs as $index => $log): ?>
                    <tr>
                        <td><?= $offset + $index + 1 ?></td>
                        <td style="white-space: nowrap;"><?= date('Y-m-d h:i A', strtotime($log['timestamp'])) ?></td>
                        <td style="font-weight: 500;"><?= htmlspecialchars($log['full_name']) ?></td>
                        <td>
                            <span class="badge <?= $log['role'] === 'admin' ? 'badge-primary' : 'badge-success' ?>">
                                <?= $log['role'] === 'admin' ? 'أدمن' : 'مدير مشروع' ?>
                            </span>
                        </td>
                        <td style="font-weight: 600; color: var(--primary);"><?= htmlspecialchars($log['action']) ?></td>
                        <td><?= htmlspecialchars($log['details']) ?></td>
                    </tr>
                <?php endforeach; ?>
            <?php else: ?>
                <tr>
                    <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 2rem;">لا توجد سجلات.</td>
                </tr>
            <?php endif; ?>
        </tbody>
    </table>
</div>

<!-- Pagination -->
<?php if ($total_pages > 1): ?>
<div style="display: flex; justify-content: center; gap: 10px; margin-top: 1.5rem;">
    <?php for ($i = 1; $i <= $total_pages; $i++): ?>
        <a href="?page=<?= $i ?>" class="btn <?= $i === $page ? 'btn-primary' : '' ?>" style="<?= $i !== $page ? 'background: #E5E7EB; color: var(--text-main);' : '' ?>">
            <?= $i ?>
        </a>
    <?php endfor; ?>
</div>
<?php endif; ?>

<?php require_once 'includes/footer.php'; ?>
