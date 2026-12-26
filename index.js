// ========== WAIT FOR DOM TO LOAD ==========
document.addEventListener('DOMContentLoaded', function() {
    
    // ========== CART FUNCTIONALITY ==========
    let cartCount = 0;
    const cartCountElement = document.querySelector('.cart-count');
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            cartCount++;
            if (cartCountElement) {
                cartCountElement.textContent = cartCount;
                
                // Add animation effect
                cartCountElement.style.transform = 'scale(1.3)';
                setTimeout(() => {
                    cartCountElement.style.transform = 'scale(1)';
                }, 200);
                
                // Show temporary notification
                showNotification('Item added to cart!');
            }
        });
    });
    
        // ========== NOTIFICATION FUNCTION ==========
    function showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(notification);
        
        // Style notification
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
        notification.style.animation = 'slideInRight 0.3s ease';
        
        // Remove after 2 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 2000);
    }
    
    // ========== QUICK VIEW BUTTONS ==========
    const quickViewButtons = document.querySelectorAll('.quick-view');
    
    quickViewButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const dishCard = this.closest('.dish-card');
            const dishName = dishCard.querySelector('h3').textContent;
            const dishPrice = dishCard.querySelector('.dish-price').textContent;
            
            showNotification(`${dishName} - ${dishPrice}`);
        });
    });
    
    // ========== NEWSLETTER FORM SUBMISSION ==========
    const newsletterForm = document.querySelector('.newsletter-form');
    
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('input[type="email"]');
            const email = emailInput.value.trim();
            
            if (email === '') {
                showNotification('Please enter your email address');
                emailInput.style.border = '2px solid #e74c3c';
                setTimeout(() => {
                    emailInput.style.border = '';
                }, 2000);
            } else if (!isValidEmail(email)) {
                showNotification('Please enter a valid email address');
                emailInput.style.border = '2px solid #e74c3c';
                setTimeout(() => {
                    emailInput.style.border = '';
                }, 2000);
            } else {
                showNotification('Thank you for subscribing! 🎉');
                emailInput.value = '';
            }
        });
    }
    
    // ========== EMAIL VALIDATION FUNCTION ==========
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    // ========== HERO STATS COUNTER ANIMATION ==========
    const stats = document.querySelectorAll('.stat h3');
    
    function animateNumbers() {
        stats.forEach(stat => {
            const text = stat.textContent;
            const isNumber = /^\d+/.test(text);
            
            if (isNumber) {
                const targetNumber = parseInt(text);
                let currentNumber = 0;
                const increment = targetNumber / 50;
                const updateNumber = () => {
                    if (currentNumber < targetNumber) {
                        currentNumber += increment;
                        stat.textContent = Math.floor(currentNumber) + (text.includes('+') ? '+' : '');
                        requestAnimationFrame(updateNumber);
                    } else {
                        stat.textContent = targetNumber + (text.includes('+') ? '+' : '');
                    }
                };
                updateNumber();
            }
        });
    }
    
    // Trigger counter animation when stats come into view
    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateNumbers();
                    observer.disconnect();
                }
            });
        }, { threshold: 0.5 });
        observer.observe(heroStats);
    }
    
    // ========== ANIMATE FEATURED DISHES ON SCROLL ==========
    const dishCards = document.querySelectorAll('.dish-card');
    
    const fadeInObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                fadeInObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    dishCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        fadeInObserver.observe(card);
    });
    
    // ========== NAVBAR SCROLL EFFECT ==========
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
    navbar.style.background = 'rgba(255,255,255,0.98)';
    navbar.style.boxShadow = '0 2px 15px rgba(0,0,0,0.05)';
    } 
    else {
    navbar.style.background = 'rgba(255,255,255,0.95)';
    navbar.style.boxShadow = 'none';
    }
    });
    
    // ========== ADD TO CART BUTTON HOVER EFFECT ==========
    const allAddButtons = document.querySelectorAll('.add-to-cart');
    
    allAddButtons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
    
 // ========== LOGO CLICK EFFECT - NO MOVEMENT ==========
const logo = document.querySelector('.logo');
if (logo) {
    logo.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Add glow effect only - no transform
        this.style.filter = 'drop-shadow(0 0 8px #e67e22)';
        
        // Logo icon spin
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
        
        // Show welcome message
        showNotification('🍽️ Welcome back to FlavorHaven!');
    });
    
    // Hover effect - no movement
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
    
    // ========== CART ICON CLICK ==========
    const cartIcon = document.querySelector('.cart-icon');
if (cartIcon) {
    cartIcon.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = 'cart.html';
    });
}
    
    // ========== WELCOME CONSOLE MESSAGE ==========
    console.log('%c🍽️ Welcome to FlavorHaven!', 'color: #e67e22; font-size: 14px; font-weight: bold;');


        // ========== ADD CSS ANIMATIONS ==========
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(styleSheet);
    
});

