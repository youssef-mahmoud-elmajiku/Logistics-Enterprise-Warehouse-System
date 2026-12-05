<?php
require_once 'includes/header.php';
requireAdmin();

// Fetch summary statistics
$stats = [];

// Total Items
$stmt = $pdo->query("SELECT COUNT(*) FROM inventory");
$stats['total_items_types'] = $stmt->fetchColumn();

// Total Qty
$stmt = $pdo->query("SELECT SUM(total_qty) FROM inventory");
$stats['total_items_qty'] = $stmt->fetchColumn() ?: 0;

// Total Available
$stmt = $pdo->query("SELECT SUM(available_qty) FROM inventory");
$stats['available_qty'] = $stmt->fetchColumn() ?: 0;

// Pending Requests
$stmt = $pdo->query("SELECT COUNT(*) FROM requests WHERE status = 'pending'");
$stats['pending_requests'] = $stmt->fetchColumn();

// Most consumed (Top 5 requested items)
$stmt = $pdo->query("
    SELECT i.name, COUNT(r.id) as request_count, SUM(r.quantity) as total_requested 
    FROM requests r 
    JOIN inventory i ON r.item_id = i.id 
    GROUP BY i.id 
    ORDER BY total_requested DESC 
    LIMIT 5
");
$top_items = $stmt->fetchAll();

// Recent Activity (Logs)
$stmt = $pdo->query("
    SELECT l.*, u.full_name 
    FROM logs l 
    JOIN users u ON l.user_id = u.id 
    ORDER BY l.timestamp DESC 
    LIMIT 10
");
$recent_logs = $stmt->fetchAll();
?>

<div class="dashboard-stats" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
    <div class="glass-panel" style="padding: 1.5rem; text-align: center;">
        <h3 style="color: var(--text-muted); font-size: 1rem;">إجمالي أنواع العهدة</h3>
        <div style="font-size: 2.5rem; font-weight: bold; color: var(--primary);"><?= $stats['total_items_types'] ?></div>
    </div>
    <div class="glass-panel" style="padding: 1.5rem; text-align: center;">
        <h3 style="color: var(--text-muted); font-size: 1rem;">إجمالي الكميات (قطع)</h3>
        <div style="font-size: 2.5rem; font-weight: bold; color: var(--primary);"><?= $stats['total_items_qty'] ?></div>
    </div>
    <div class="glass-panel" style="padding: 1.5rem; text-align: center;">
        <h3 style="color: var(--text-muted); font-size: 1rem;">المتاح حالياً</h3>
        <div style="font-size: 2.5rem; font-weight: bold; color: var(--secondary);"><?= $stats['available_qty'] ?></div>
    </div>
    <div class="glass-panel" style="padding: 1.5rem; text-align: center;">
        <h3 style="color: var(--text-muted); font-size: 1rem;">طلبات معلقة</h3>
        <div style="font-size: 2.5rem; font-weight: bold; color: var(--warning);"><?= $stats['pending_requests'] ?></div>
    </div>
</div>

<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
    <!-- Top Consumed Items -->
    <div class="glass-panel" style="padding: 1.5rem;">
        <h3 style="margin-bottom: 1rem; color: var(--primary);"><i class="fas fa-fire"></i> أكثر الخامات استهلاكاً</h3>
        <?php if (count($top_items) > 0): ?>
            <ul style="list-style: none;">
                <?php foreach ($top_items as $item): ?>
                    <li style="padding: 1rem 0; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between;">
                        <span><?= htmlspecialchars($item['name']) ?></span>
                        <span class="badge badge-warning"><?= $item['total_requested'] ?> قطعة</span>
                    </li>
                <?php endforeach; ?>
            </ul>
        <?php else: ?>
            <p style="color: var(--text-muted);">لا توجد بيانات كافية بعد.</p>
        <?php endif; ?>
    </div>

    <!-- Recent Activity -->
    <div class="glass-panel" style="padding: 1.5rem;">
        <h3 style="margin-bottom: 1rem; color: var(--primary);"><i class="fas fa-bolt"></i> أحدث النشاطات</h3>
        <?php if (count($recent_logs) > 0): ?>
            <ul style="list-style: none;">
                <?php foreach ($recent_logs as $log): ?>
                    <li style="padding: 1rem 0; border-bottom: 1px solid var(--border);">
                        <div style="font-weight: 500;"><?= htmlspecialchars($log['action']) ?></div>
                        <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 5px;">
                            <i class="far fa-user"></i> <?= htmlspecialchars($log['full_name']) ?> - 
                            <i class="far fa-clock"></i> <?= date('Y-m-d H:i', strtotime($log['timestamp'])) ?>
                        </div>
                        <?php if ($log['details']): ?>
                            <div style="font-size: 0.9rem; margin-top: 5px;"><?= htmlspecialchars($log['details']) ?></div>
                        <?php endif; ?>
                    </li>
                <?php endforeach; ?>
            </ul>
        <?php else: ?>
            <p style="color: var(--text-muted);">لا توجد نشاطات بعد.</p>
        <?php endif; ?>
    </div>
</div>

<?php require_once 'includes/footer.php'; ?>
