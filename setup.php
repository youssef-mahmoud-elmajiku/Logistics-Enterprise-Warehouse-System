<?php
require_once 'includes/config.php';

echo "<h2>Setup Script: Creating Users</h2>";

$users = [
    [
        'username' => 'admin',
        'password' => 'admin123',
        'role' => 'admin',
        'full_name' => 'Logistics Manager'
    ],
    [
        'username' => 'pm1',
        'password' => 'pm123',
        'role' => 'project_manager',
        'full_name' => 'Project Manager 1'
    ]
];

try {
    foreach ($users as $user) {
        $hashed_password = password_hash($user['password'], PASSWORD_DEFAULT);
        
        // Check if user exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
        $stmt->execute([$user['username']]);
        if ($stmt->fetch()) {
            // Update password for existing user
            $update = $pdo->prepare("UPDATE users SET password = ? WHERE username = ?");
            $update->execute([$hashed_password, $user['username']]);
            echo "<p>Updated password for user: {$user['username']}</p>";
        } else {
            // Insert new user
            $insert = $pdo->prepare("INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)");
            $insert->execute([$user['username'], $hashed_password, $user['role'], $user['full_name']]);
            echo "<p>Created user: {$user['username']}</p>";
        }
    }
    echo "<p style='color:green;'>Setup completed successfully! <a href='index.php'>Go to Login</a></p>";
    echo "<p style='color:red;'><b>Important:</b> Please delete this file (setup.php) after running it.</p>";
} catch (Exception $e) {
    echo "<p style='color:red;'>Error: " . $e->getMessage() . "</p>";
}
?>
