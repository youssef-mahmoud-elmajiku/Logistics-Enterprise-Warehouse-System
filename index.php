<?php
require_once 'includes/config.php';
require_once 'includes/auth.php';

// Redirect if already logged in
if (isLoggedIn()) {
    if ($_SESSION['role'] === 'admin') {
        header("Location: dashboard.php");
    } else {
        header("Location: inventory.php");
    }
    exit();
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = trim($_POST['password'] ?? '');

    if (empty($username) || empty($password)) {
        $error = 'الرجاء إدخال اسم المستخدم وكلمة المرور.';
    } else {
        $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            login($user);
            
            // Redirect based on role
            if ($user['role'] === 'admin') {
                header("Location: dashboard.php");
            } else {
                header("Location: inventory.php");
            }
            exit();
        } else {
            $error = 'بيانات الدخول غير صحيحة.';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>تسجيل الدخول - نظام اللوجيستكس</title>
    <link rel="stylesheet" href="assets/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <div class="login-wrapper">
        <div class="login-card glass-panel animate-fade-in">
            <h2 style="font-weight: 800; font-size: 2rem; color: var(--primary); text-transform: uppercase;"><i class="fas fa-boxes-packing"></i> Enactus <span style="color: var(--secondary);">Logistics</span></h2>
            <p style="text-align: center; margin-bottom: 1.5rem; color: var(--text-muted);">قم بتسجيل الدخول للوصول إلى النظام</p>
            
            <?php if ($error): ?>
                <div style="background: var(--danger); color: white; padding: 10px; border-radius: 8px; margin-bottom: 15px; text-align: center;">
                    <?= htmlspecialchars($error) ?>
                </div>
            <?php endif; ?>

            <form method="POST" action="index.php">
                <div class="form-group">
                    <label for="username">اسم المستخدم</label>
                    <input type="text" id="username" name="username" class="form-control" required autofocus>
                </div>
                <div class="form-group">
                    <label for="password">كلمة المرور</label>
                    <input type="password" id="password" name="password" class="form-control" required>
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%;">تسجيل الدخول</button>
            </form>
            
            <div style="margin-top: 20px; text-align: center; font-size: 0.85rem; color: var(--text-muted);">
                <p>للأدمن: admin / admin123</p>
                <p>لمدير المشروع: pm1 / pm123</p>
            </div>
        </div>
    </div>
</body>
</html>
