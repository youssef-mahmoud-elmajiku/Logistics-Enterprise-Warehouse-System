<?php
// includes/header.php
require_once 'config.php';
require_once 'auth.php';

requireLogin();
$currentUser = getUser();
$currentPage = basename($_SERVER['PHP_SELF']);
?>
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>نظام الإدارة اللوجيستية</title>
    <link rel="stylesheet" href="/assets/style.css">
    <!-- FontAwesome for icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <div class="app-container">
        <!-- Sidebar -->
        <aside class="sidebar glass-panel">
            <div class="logo">
                <i class="fas fa-boxes-packing"></i> Enactus <span>Logistics</span>
            </div>
            
            <ul class="nav-links">
                <?php if ($currentUser['role'] === 'admin'): ?>
                <li>
                    <a href="dashboard.php" class="<?= $currentPage == 'dashboard.php' ? 'active' : '' ?>">
                        <i class="fas fa-chart-line"></i> لوحة التحكم
                    </a>
                </li>
                <?php endif; ?>
                <li>
                    <a href="inventory.php" class="<?= $currentPage == 'inventory.php' ? 'active' : '' ?>">
                        <i class="fas fa-warehouse"></i> العهدة والمخزون
                    </a>
                </li>
                <li>
                    <a href="requests.php" class="<?= $currentPage == 'requests.php' ? 'active' : '' ?>">
                        <i class="fas fa-clipboard-list"></i> الطلبات والموافقات
                    </a>
                </li>
                <?php if ($currentUser['role'] === 'admin'): ?>
                <li>
                    <a href="reports.php" class="<?= $currentPage == 'reports.php' ? 'active' : '' ?>">
                        <i class="fas fa-history"></i> التقارير والمسار
                    </a>
                </li>
                <?php endif; ?>
                <li>
                    <a href="logout.php" style="color: var(--danger); margin-top: 2rem;">
                        <i class="fas fa-sign-out-alt"></i> تسجيل الخروج
                    </a>
                </li>
            </ul>
        </aside>

        <!-- Main Content -->
        <main class="main-content">
            <header class="top-header glass-panel" style="padding: 1rem 2rem; margin-bottom: 2rem;">
                <div>
                    <h2 style="margin:0; font-size: 1.5rem; color: var(--primary);">مرحباً، <?= htmlspecialchars($currentUser['full_name']) ?> 👋</h2>
                    <span class="badge <?= $currentUser['role'] === 'admin' ? 'badge-primary' : 'badge-success' ?>" style="margin-top: 5px; display: inline-block;">
                        <?= $currentUser['role'] === 'admin' ? 'مسؤول لوجيستكس' : 'مدير مشروع' ?>
                    </span>
                </div>
                <div>
                    <!-- Could add notifications icon here -->
                </div>
            </header>
            <div class="animate-fade-in">
