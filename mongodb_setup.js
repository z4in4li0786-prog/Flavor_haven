const { MongoClient } = require('mongodb');

// DNS fix (taake internet address dhoond sake)
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const URI = process.env.MONGODB_URI;
if (!URI) {
  throw new Error('MONGODB_URI environment variable is required');
}

const DB_NAME = process.env.MONGODB_DB || 'flavor_haven';

const menuItems = [
  { name: 'Truffle Bruschetta',    description: 'Toasted artisan bread, truffle oil, fresh tomatoes, basil, balsamic glaze', price: 9.99,  category: 'starters' },
  { name: 'Crispy Calamari',       description: 'Lightly fried calamari, served with spicy marinara and lemon aioli',          price: 11.99, category: 'starters' },
  { name: 'Cheesy Garlic Bread',   description: 'Toasted baguette with garlic butter, mozzarella, and herbs',                   price: 6.99,  category: 'starters' },
  { name: 'Margherita Pizza',      description: 'San Marzano tomatoes, fresh mozzarella, basil, extra virgin olive oil',        price: 12.99, category: 'mains' },
  { name: 'Wagyu Beef Burger',     description: 'Japanese wagyu, truffle aioli, aged cheddar, caramelized onions',              price: 18.99, category: 'mains' },
  { name: 'Premium Sushi Platter', description: 'Fresh salmon, tuna, yellowtail, avocado, wasabi, ginger',                      price: 32.99, category: 'mains' },
  { name: 'Chicken Tikka Masala',  description: 'Tender chicken in creamy spiced tomato sauce, served with basmati rice',       price: 14.99, category: 'mains' },
  { name: 'Miso Glazed Salmon',    description: 'Atlantic salmon, miso glaze, sesame seeds, wasabi puree',                      price: 24.99, category: 'seafood' },
  { name: 'Garlic Butter Shrimp',  description: 'Succulent shrimp sautéed in garlic butter sauce, served with lemon',           price: 19.99, category: 'seafood' },
  { name: 'Butter Lobster Tail',   description: 'Grilled lobster tail served with drawn butter and lemon wedge',                price: 34.99, category: 'seafood' },
  { name: 'Molten Chocolate Cake', description: 'Warm chocolate cake with liquid center, vanilla ice cream',                    price: 7.99,  category: 'desserts' },
  { name: 'New York Cheesecake',   description: 'Creamy cheesecake with berry compote and whipped cream',                       price: 6.99,  category: 'desserts' },
  { name: 'Tiramisu',              description: 'Classic Italian dessert with coffee-soaked ladyfingers and mascarpone',        price: 5.99,  category: 'desserts' },
  { name: 'Italian Espresso',      description: 'Rich, bold espresso shot from Italian roasted beans',                          price: 3.99,  category: 'drinks' },
  { name: 'Signature Mojito',      description: 'Fresh mint, lime, rum, soda water, and a touch of sugar',                      price: 8.99,  category: 'drinks' },
  { name: 'Iced Caramel Latte',    description: 'Espresso, milk, caramel syrup over ice, topped with whipped cream',            price: 4.99,  category: 'drinks' },
];

(async () => {
  // Yahan SSL error ko fix karne ke liye autoSelectFamily: false add kiya gaya hai
  const client = new MongoClient(URI, {
    tls: true,
    autoSelectFamily: false
  });
  
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db(DB_NAME);
    const users = db.collection('users');
    const menu = db.collection('menu_items');
    const orders = db.collection('orders');

    await users.createIndex({ email: 1 }, { unique: true, name: 'uniq_users_email' });
    await orders.createIndex({ email: 1 }, { name: 'idx_orders_email' });
    await orders.createIndex({ order_date: -1 }, { name: 'idx_orders_date' });
    console.log('✅ Indexes created');

    const existingCount = await menu.countDocuments();
    if (existingCount === 0) {
      const now = new Date();
      const seeded = menuItems.map(m => ({ ...m, created_at: now }));
      const result = await menu.insertMany(seeded);
      console.log(`✅ Seeded ${result.insertedCount} menu items`);
    } else {
      console.log(`ℹ️  menu_items already has ${existingCount} docs — skipping seed`);
    }
  } catch (err) {
    console.error('❌ Setup failed:', err.message);
  } finally {
    await client.close();
  }
})();