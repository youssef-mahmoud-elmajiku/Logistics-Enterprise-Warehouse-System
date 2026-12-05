<?php
// includes/config.php

define('DB_HOST', 'sql309.infinityfree.com');
define('DB_USER', 'if0_39017904');
define('DB_PASS', 'cabo1295');
define('DB_NAME', 'if0_39017904_logistics_db');

try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8", DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}
?>
