// ========== WAIT FOR DOM TO LOAD ==========
document.addEventListener('DOMContentLoaded', function() {
    
    // ========== FETCH MENU FROM API ==========
    fetch('http://localhost:8000/api.php?action=getMenu')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayMenu(data.menu);
            } else {
                console.log('Failed to load menu');
                showNotification('Error loading menu. Please refresh.', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Connection error. Please try again.', 'error');
        });
    
    function displayMenu(menuItems) {
        const menuGrid = document.querySelector('.menu-grid');
        if (!menuGrid) return;
        
        menuGrid.innerHTML = '';
        
        // 16 Items ki 100% Tested aur Perfect Pictures (No humans, only food)
        const itemImages = {
            // Starters
            'Truffle Bruschetta': 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400&h=300&fit=crop',
            'Crispy Calamari': 'https://images.pexels.com/photos/1583884/pexels-photo-1583884.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop',
            'Cheesy Garlic Bread': 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=400&h=300&fit=crop',
            
            // Mains
            'Margherita Pizza': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop',
            'Wagyu Beef Burger': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
            'Premium Sushi Platter': 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop',
            'Chicken Tikka Masala': 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop',
            
            // Seafood
            'Miso Glazed Salmon': 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&h=300&fit=crop',
            'Garlic Butter Shrimp': 'https://images.unsplash.com/photo-1625943553852-781c6dd46faa?w=400&h=300&fit=crop',
            'Butter Lobster Tail': 'https://images.unsplash.com/photo-1559742811-822873691df8?w=400&h=300&fit=crop',
            
            // Desserts
            'Molten Chocolate Cake': 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=300&fit=crop',
            'New York Cheesecake': 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&h=300&fit=crop',
            'Tiramisu': 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=400&h=300&fit=crop',
            
            // Drinks
            'Italian Espresso': 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&h=300&fit=crop',
            'Signature Mojito': 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&h=300&fit=crop',
            'Iced Caramel Latte': 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&h=300&fit=crop'
        };

        menuItems.forEach(item => {
            const card = document.createElement('div');
            card.className = 'menu-card';
            card.setAttribute('data-category', item.category.toLowerCase());
            
            // Image load karna
            const imgUrl = itemImages[item.name] ? itemImages[item.name] : 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop';
            
            card.innerHTML = `
                <div class="menu-card-image">
                    <img src="${imgUrl}" alt="${item.name}">
                    <div class="menu-card-overlay">
                        <button class="quick-add" data-name="${item.name}" data-price="${item.price}" data-category="${item.category}">Add to Cart</button>
                    </div>
                </div>
                <div class="menu-card-info">
                    <div class="menu-card-header">
                        <h3>${item.name}</h3>
                        <span class="menu-price">$${item.price}</span>
                    </div>
                    <p>${item.description || 'Delicious food made with fresh ingredients'}</p>
                    <div class="menu-card-footer">
                        <span class="category-badge">${item.category}</span>
                        <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i>
                    </div>
                </div>
            `;
            menuGrid.appendChild(card);
        });
        
        // Re-attach event listeners after menu is loaded
        attachEventListeners();
        setupCategoryFilters();
    }
    
    function attachEventListeners() {
        // Add to Cart functionality
        const addToCartButtons = document.querySelectorAll('.quick-add');
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        addToCartButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const dishName = this.dataset.name;
                const dishPrice = parseFloat(this.dataset.price);
                const dishCategory = this.dataset.category;
                
                // Yahan item ki image nikal rahe hain
                const currentImages = {
                    'Truffle Bruschetta': 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400&h=300&fit=crop',
                    'Crispy Calamari': 'https://images.pexels.com/photos/1583884/pexels-photo-1583884.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop',
                    'Cheesy Garlic Bread': 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=400&h=300&fit=crop',
                    'Margherita Pizza': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop',
                    'Wagyu Beef Burger': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
                    'Premium Sushi Platter': 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop',
                    'Chicken Tikka Masala': 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop',
                    'Miso Glazed Salmon': 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&h=300&fit=crop',
                    'Garlic Butter Shrimp': 'https://images.unsplash.com/photo-1625943553852-781c6dd46faa?w=400&h=300&fit=crop',
                    'Butter Lobster Tail': 'https://images.unsplash.com/photo-1559742811-822873691df8?w=400&h=300&fit=crop',
                    'Molten Chocolate Cake': 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=300&fit=crop',
                    'New York Cheesecake': 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&h=300&fit=crop',
                    'Tiramisu': 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=400&h=300&fit=crop',
                    'Italian Espresso': 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&h=300&fit=crop',
                    'Signature Mojito': 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&h=300&fit=crop',
                    'Iced Caramel Latte': 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&h=300&fit=crop'
                };
                
                const itemImage = currentImages[dishName] ? currentImages[dishName] : 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop';

                const existingItem = cart.find(item => item.name === dishName);
                
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cart.push({
                        name: dishName,
                        price: dishPrice,
                        category: dishCategory,
                        quantity: 1,
                        image: itemImage // <--- Yahan image save ho rahi hai
                    });
                }
                
                localStorage.setItem('cart', JSON.stringify(cart));
                
                const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
                const cartCountElements = document.querySelectorAll('.cart-count');
                cartCountElements.forEach(el => {
                    if (el) el.textContent = totalItems;
                });
                
                showNotification(`${dishName} added to cart!`);
            });
        });
        
        // Menu card hover animation
        const menuCards = document.querySelectorAll('.menu-card');
        menuCards.forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-8px)';
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
            });
        });
    }
    
    // ========== CATEGORY FILTER FUNCTION ==========
    function setupCategoryFilters() {
        const filterButtons = document.querySelectorAll('.tab-btn');
        const menuCards = document.querySelectorAll('.menu-card');
        
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                const category = this.getAttribute('data-category');
                
                menuCards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    if (category === 'all' || cardCategory === category) {
                        card.style.display = 'block';
                        card.style.animation = 'fadeIn 0.4s ease';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }
    
    // ========== UPDATE CART COUNT ON LOAD ==========
    function updateCartCountOnLoad() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCountElements = document.querySelectorAll('.cart-count');
        cartCountElements.forEach(el => {
            if (el) el.textContent = totalItems;
        });
    }
    updateCartCountOnLoad();
    
    // ========== NOTIFICATION FUNCTION ==========
    function showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = 'menu-notification';
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(notification);
        
        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.right = '20px';
        notification.style.backgroundColor = type === 'success' ? '#e67e22' : '#e74c3c';
        notification.style.color = 'white';
        notification.style.padding = '12px 24px';
        notification.style.borderRadius = '50px';
        notification.style.display = 'flex';
        notification.style.alignItems = 'center';
        notification.style.gap = '10px';
        notification.style.zIndex = '9999';
        notification.style.fontWeight = '500';
        notification.style.boxShadow = '0 5px 20px rgba(0,0,0,0.2)';
        notification.style.animation = 'slideInRight 0.3s ease';
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 2000);
    }
    
    // ========== CART ICON CLICK ==========
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'cart.html';
        });
    }
    
    // ========== OFFER BANNER BUTTON ==========
    const offerBtn = document.querySelector('.offer-btn');
    if (offerBtn) {
        offerBtn.addEventListener('click', function() {
            showNotification('Weekend special applied! Free dessert added!');
        });
    }
    
    // ========== NAVBAR SCROLL EFFECT ==========
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255,255,255,0.98)';
            navbar.style.boxShadow = '0 5px 25px rgba(0,0,0,0.1)';
        } else {
            navbar.style.background = 'rgba(255,255,255,0.95)';
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.05)';
        }
    });
    
    // ========== ADD CSS ANIMATIONS ==========
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        .cart-count {
            transition: transform 0.2s ease;
        }
        
        .quick-add {
            transition: all 0.3s ease;
        }
    `;
    document.head.appendChild(styleSheet);
    
    // ========== LOGO CLICK EFFECT ==========
    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('click', function(e) {
            e.preventDefault();
            
            this.style.filter = 'drop-shadow(0 0 8px #e67e22)';
            
            const logoIcon = this.querySelector('.logo-icon i');
            if (logoIcon) {
                logoIcon.style.transform = 'rotate(360deg)';
                logoIcon.style.transition = 'transform 0.4s ease';
                setTimeout(() => {
                    logoIcon.style.transform = 'rotate(0deg)';
                }, 400);
            }
            
            setTimeout(() => {
                this.style.filter = 'drop-shadow(0 0 0px transparent)';
            }, 300);
            
            showNotification('🍽️ Welcome to FlavorHaven!');
        });
        
        logo.addEventListener('mouseenter', function() {
            const logoIcon = this.querySelector('.logo-icon i');
            if (logoIcon) {
                logoIcon.style.color = '#f39c12';
            }
        });
        
        logo.addEventListener('mouseleave', function() {
            const logoIcon = this.querySelector('.logo-icon i');
            if (logoIcon) {
                logoIcon.style.color = 'white';
            }
        });
    }
    
    // ========== CONSOLE MESSAGE ==========
    console.log('%c🍽️ FlavorHaven Menu Page Loaded!', 'color: #e67e22; font-size: 14px; font-weight: bold;');
});