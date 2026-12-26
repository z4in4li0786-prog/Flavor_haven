document.addEventListener('DOMContentLoaded', function() {

    // ========== CHECK IF USER IS LOGGED IN ==========
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    // ========== DEFINE FUNCTIONS ==========
    
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((s, i) => s + i.quantity, 0);
        document.querySelectorAll('.cart-count').forEach(el => el.textContent = totalItems);
    }
    
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.innerHTML = `<i class="fas fa-check-circle"></i><span>${message}</span>`;
        document.body.appendChild(notification);
        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.right = '20px';
        notification.style.backgroundColor = '#e67e22';
        notification.style.color = 'white';
        notification.style.padding = '12px 24px';
        notification.style.borderRadius = '50px';
        notification.style.display = 'flex';
        notification.style.alignItems = 'center';
        notification.style.gap = '10px';
        notification.style.zIndex = '9999';
        notification.style.fontWeight = '500';
        notification.style.boxShadow = '0 5px 20px rgba(0,0,0,0.2)';
        setTimeout(() => notification.remove(), 2000);
    }
    
    function loadRecommendedDishes() {
        const recommendedGrid = document.getElementById('recommendedGrid');
        if (!recommendedGrid) {
            console.log('recommendedGrid not found');
            return;
        }
        
        const recommendedDishes = [
            { name: 'Margherita Pizza', price: 12.99, category: 'Italian', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&h=200&fit=crop' },
            { name: 'Wagyu Burger', price: 18.99, category: 'American', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=300&h=200&fit=crop' },
            { name: 'Miso Glazed Salmon', price: 24.99, category: 'Seafood', image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=300&h=200&fit=crop' },
            { name: 'Premium Sushi', price: 32.99, category: 'Japanese', image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=300&h=200&fit=crop' }
        ];
        
        recommendedGrid.innerHTML = '';
        recommendedDishes.forEach(dish => {
            const card = document.createElement('div');
            card.className = 'recommended-card';
            card.innerHTML = `
                <div class="recommended-card-image">
                    <img src="${dish.image}" alt="${dish.name}">
                </div>
                <div class="recommended-card-info">
                    <span class="recommended-category">${dish.category}</span>
                    <h3>${dish.name}</h3>
                    <div class="recommended-price">$${dish.price}</div>
                    <button class="recommended-add-btn" data-name="${dish.name}" data-price="${dish.price}">
                        Add to Cart 🛒
                    </button>
                </div>
            `;
            recommendedGrid.appendChild(card);
        });
        
        document.querySelectorAll('.recommended-add-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const name = this.dataset.name;
                const price = parseFloat(this.dataset.price);
                let cart = JSON.parse(localStorage.getItem('cart') || '[]');
                const existing = cart.find(item => item.name === name);
                if (existing) {
                    existing.quantity += 1;
                } else {
                    cart.push({ name: name, price: price, quantity: 1 });
                }
                localStorage.setItem('cart', JSON.stringify(cart));
                showNotification(`${name} added to cart!`);
                updateCartCount();
            });
        });
    }
    
    // ========== LOAD ORDERS FROM API ==========
    function loadOrders() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        if (!currentUser) return;
        
        fetch(`http://localhost:8000/api.php?action=getOrders&email=${encodeURIComponent(currentUser.email)}`) // <--- YAHAN LINK UPDATE KIYA HAI
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    displayOrders(data.orders);
                } else {
                    console.log('Failed to load orders');
                    showNotification('Error loading orders', 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('Connection error', 'error');
            });
    }
    
    function displayOrders(orders) {
        const tableBody = document.getElementById('ordersTableBody');
        
        if (!tableBody) return;
        
        if (orders.length === 0) {
            tableBody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="6">
                        <div class="empty-state">
                            <i class="fas fa-shopping-bag"></i>
                            <p>No orders yet</p>
                            <a href="menu.html" class="empty-btn">Start Ordering</a>
                        </div>
                     <\/td>
                <\/tr>
            `;
            return;
        }
        
        tableBody.innerHTML = '';
        orders.forEach(order => {
            // Parse items if it's a string, otherwise use as is
            let items = order.items;
            if (typeof items === 'string') {
                try {
                    items = JSON.parse(items);
                } catch(e) {
                    items = [];
                }
            }
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${order.id}<\/td>
                <td>${new Date(order.order_date).toLocaleDateString()}<\/td>
                <td>${items.length} items<\/td>
                <td>$${parseFloat(order.total).toFixed(2)}<\/td>
                <td><span class="status-badge ${order.status}">${order.status}<\/span><\/td>
                <td>
                    <button class="reorder-btn" data-order='${JSON.stringify(items)}'>Reorder</button>
                    <button class="remove-btn" data-order-id="${order.id}">Remove<\/button>
                <\/td>
            `;
            tableBody.appendChild(row);
        });
        
        // Reorder functionality
        document.querySelectorAll('.reorder-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const items = JSON.parse(this.dataset.order);
                let cart = JSON.parse(localStorage.getItem('cart') || '[]');
                items.forEach(item => {
                    const existing = cart.find(c => c.name === item.name);
                    if (existing) {
                        existing.quantity += item.quantity;
                    } else {
                        cart.push({...item});
                    }
                });
                localStorage.setItem('cart', JSON.stringify(cart));
                showNotification('Items added to cart!');
                window.location.href = 'cart.html';
            });
        });
        
        // Remove order functionality (from localStorage only - API version later)
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const orderId = parseInt(this.dataset.orderId);
                showNotification('Remove from database coming soon');
            });
        });
        
        // Update stats
        const totalOrders = orders.length;
        const totalSpent = orders.reduce((sum, order) => sum + parseFloat(order.total), 0);
        
        const totalOrdersElem = document.querySelector('.stat-card:first-child h3');
        const totalSpentElem = document.querySelector('.stat-card:nth-child(2) h3');
        
        if (totalOrdersElem) totalOrdersElem.textContent = totalOrders;
        if (totalSpentElem) totalSpentElem.textContent = `$${totalSpent.toFixed(0)}+`;
    }
    
    // ========== CALL FUNCTIONS ==========
    loadOrders();
    updateCartCount();
    loadRecommendedDishes();
    
    // ========== LOGOUT ==========
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }
    
    // ========== CART ICON CLICK ==========
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'cart.html';
        });
    }
});