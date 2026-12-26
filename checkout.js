document.addEventListener('DOMContentLoaded', function() {

    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }
    
    displayOrderSummary();
    
    function displayOrderSummary() {
        let subtotal = 0;
        let itemsHtml = '';
        cart.forEach(item => {
            itemsHtml += `<div class="order-item">${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</div>`;
            subtotal += item.price * item.quantity;
        });
        document.getElementById('orderItems').innerHTML = itemsHtml;
        const total = subtotal + 2.99 + (subtotal * 0.10);
        document.getElementById('total').textContent = `$${total.toFixed(2)}`;
    }
    
    document.getElementById('placeOrderBtn').addEventListener('click', function() {
        const fullName = document.getElementById('fullName')?.value;
        const phone = document.getElementById('phone')?.value;
        const email = document.getElementById('email')?.value;
        const address = document.getElementById('address')?.value;
        const city = document.getElementById('city')?.value;
        const zip = document.getElementById('zip')?.value;
        const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value;
        
        if (!fullName || !phone || !email || !address || !city || !zip) {
            showNotification('Please fill all delivery details', 'error');
            return;
        }
        
        let subtotal = 0;
        cart.forEach(item => subtotal += item.price * item.quantity);
        const deliveryFee = 2.99;
        const tax = subtotal * 0.10;
        const total = subtotal + deliveryFee + tax;
        
        // Send order to API instead of localStorage
       	fetch('http://localhost:8000/api.php?action=placeOrder', { // <--- YAHAN LINK UPDATE KIYA HAI
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customerName: fullName,
                email: email,
                phone: phone,
                address: `${address}, ${city}, ${zip}`,
                items: cart,
                subtotal: subtotal,
                deliveryFee: deliveryFee,
                tax: tax,
                total: total,
                paymentMethod: paymentMethod
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                localStorage.setItem('cart', '[]');
                showNotification('Order placed successfully! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 2000);
            } else {
                showNotification(data.message, 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Connection error. Please try again.', 'error');
        });
    });
    
    function showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${message}</span>`;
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
        setTimeout(() => notification.remove(), 2500);
    }
});