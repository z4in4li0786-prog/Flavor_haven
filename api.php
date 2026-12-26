<?php
require_once 'config.php';

header('Content-Type: application/json');

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

function respond($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

function readJson() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

// ========== SIGNUP ==========
if ($action === 'signup' && $method === 'POST') {
    $data = readJson();
    $name = trim($data['name'] ?? '');
    $email = trim($data['email'] ?? '');
    $password = $data['password'] ?? '';

    if ($name === '' || $email === '' || $password === '') {
        respond(['success' => false, 'message' => 'All fields are required'], 400);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(['success' => false, 'message' => 'Invalid email address'], 400);
    }
    if (strlen($password) < 6) {
        respond(['success' => false, 'message' => 'Password must be at least 6 characters'], 400);
    }

    $users = $db->selectCollection('users');
    
    if ($users->findOne(['email' => $email])) {
        respond(['success' => false, 'message' => 'Email already exists'], 409);
    }

    try {
        $users->insertOne([
            'name' => $name,
            'email' => $email,
            'password' => password_hash($password, PASSWORD_DEFAULT),
            'created_at' => new MongoDB\BSON\UTCDateTime()
        ]);
        respond(['success' => true, 'message' => 'Account created successfully'], 201);
    } catch (Exception $e) {
        respond(['success' => false, 'message' => 'Signup failed'], 500);
    }
}

// ========== LOGIN ==========
if ($action === 'login' && $method === 'POST') {
    $data = readJson();
    $email = trim($data['email'] ?? '');
    $password = $data['password'] ?? '';

    if ($email === '' || $password === '') {
        respond(['success' => false, 'message' => 'Email and password are required'], 400);
    }

    $users = $db->selectCollection('users');
    $user = $users->findOne(['email' => $email]);

    if ($user && password_verify($password, $user['password'])) {
        respond([
            'success' => true,
            'message' => 'Login successful',
            'user' => [
                'id' => (string)$user['_id'],
                'name' => $user['name'],
                'email' => $user['email']
            ]
        ]);
    } else {
        respond(['success' => false, 'message' => 'Invalid email or password'], 401);
    }
}

// ========== GET MENU ==========
if ($action === 'getMenu' && $method === 'GET') {
    $menu = $db->selectCollection('menu_items');
    $items = $menu->find()->toArray();
    
    $cleanItems = [];
    foreach ($items as $item) {
        $cleanItems[] = [
            'id' => (string)$item['_id'],
            'name' => $item['name'],
            'description' => $item['description'] ?? '',
            'price' => (float)$item['price'],
            'category' => $item['category']
        ];
    }
    respond(['success' => true, 'menu' => $cleanItems]);
}

// ========== PLACE ORDER ==========
if ($action === 'placeOrder' && $method === 'POST') {
    $data = readJson();
    $email = trim($data['email'] ?? '');
    
    if (!$email) {
        respond(['success' => false, 'message' => 'Email required'], 400);
    }

    $menu = $db->selectCollection('menu_items');
    $subtotal = 0;
    
    foreach ($data['items'] as &$item) {
        $dbItem = $menu->findOne(['name' => $item['name']]);
        if ($dbItem) {
            $item['price'] = (float)$dbItem['price'];
            $subtotal += $item['price'] * (int)$item['quantity'];
        }
    }

    $deliveryFee = 2.99;
    $tax = round($subtotal * 0.10, 2);
    $total = round($subtotal + $deliveryFee + $tax, 2);

    $orders = $db->selectCollection('orders');
    $result = $orders->insertOne([
        'customer_name' => $data['customerName'],
        'email' => $email,
        'phone' => $data['phone'],
        'address' => $data['address'],
        'items' => $data['items'],
        'subtotal' => $subtotal,
        'delivery_fee' => $deliveryFee,
        'tax' => $tax,
        'total' => $total,
        'payment_method' => $data['paymentMethod'],
        'status' => 'pending',
        'order_date' => new MongoDB\BSON\UTCDateTime()
    ]);

    if ($result->getInsertedCount() > 0) {
        respond(['success' => true, 'message' => 'Order placed successfully', 'orderId' => (string)$result->getInsertedId()], 201);
    } else {
        respond(['success' => false, 'message' => 'Order failed'], 500);
    }
}

// ========== GET ORDERS ==========
if ($action === 'getOrders' && $method === 'GET') {
    $email = trim($_GET['email'] ?? '');
    if ($email === '') {
        respond(['success' => false, 'message' => 'Email required'], 400);
    }

    $orders = $db->selectCollection('orders');
    $cursor = $orders->find(['email' => $email], ['sort' => ['order_date' => -1]]);
    
    $result = [];
    foreach ($cursor as $order) {
        $result[] = [
            'id' => (string)$order['_id'],
            'customer_name' => $order['customer_name'],
            'email' => $order['email'],
            'phone' => $order['phone'],
            'address' => $order['address'],
            'items' => $order['items'],
            'subtotal' => (float)$order['subtotal'],
            'delivery_fee' => (float)$order['delivery_fee'],
            'tax' => (float)$order['tax'],
            'total' => (float)$order['total'],
            'payment_method' => $order['payment_method'],
            'status' => $order['status'],
            'order_date' => $order['order_date']->toDateTime()->format('Y-m-d\TH:i:s\Z')
        ];
    }
    
    respond(['success' => true, 'orders' => $result]);
}

respond(['error' => 'Invalid action'], 404);
?>