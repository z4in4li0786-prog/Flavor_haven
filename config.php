<?php
// Set headers to allow API requests from your frontend
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Require the Composer autoloader so we can use the MongoDB library
require_once __DIR__ . '/vendor/autoload.php';

$mongoUri = getenv('MONGODB_URI');
if ($mongoUri === false || trim($mongoUri) === '') {
    throw new RuntimeException('MONGODB_URI environment variable is required');
}
$dbName = getenv('MONGODB_DB');
if ($dbName === false || trim($dbName) === '') {
    $dbName = 'flavor_haven';
}

try {
    // Connect to MongoDB
    $client = new MongoDB\Client($mongoUri);
    $db = $client->selectDatabase($dbName);
} catch (Exception $e) {
    // If connection fails, return clean JSON error
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}
?>