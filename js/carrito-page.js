// ==========================================
// CARRITO - PÁGINA
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    checkUserSession();
    displayCartItems();
});

function displayCartItems() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cart = window.cart;
    
    if (cart.items.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="bi bi-cart-x"></i>
                <h3>Tu carrito está vacío</h3>
                <p class="text-muted">Agrega productos para comenzar tu compra</p>
                <a href="../index.html" class="btn btn-primary mt-3">
                    <i class="bi bi-shop"></i> Ir a la Tienda
                </a>
            </div>
        `;
        updateSummary();
        return;
    }
    
    cartItemsContainer.innerHTML = cart.items.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image || '../img/producto-demo.jpg'}" alt="${item.name}" class="cart-item-image">
            
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-brand">${item.brand || 'Genérico'}</div>
                <div class="cart-item-price">$${item.price.toLocaleString('es-AR')}</div>
            </div>
            
            <div class="cart-item-quantity">
                <button class="quantity-btn" onclick="decreaseQuantity(${item.id})">
                    <i class="bi bi-dash"></i>
                </button>
                <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="${item.stock}" 
                       onchange="updateQuantity(${item.id}, this.value)">
                <button class="quantity-btn" onclick="increaseQuantity(${item.id})">
                    <i class="bi bi-plus"></i>
                </button>
            </div>
            
            <div class="cart-item-total">
                <div style="font-size: 0.9rem; color: #6c757d;">Subtotal</div>
                <div class="cart-item-price">$${(item.price * item.quantity).toLocaleString('es-AR')}</div>
            </div>
            
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
                <i class="bi bi-trash"></i>
            </button>
        </div>
    `).join('');
    
    updateSummary();
}

function updateSummary() {
    const cart = window.cart;
    const itemCount = cart.getItemCount();
    const total = cart.getTotal();
    
    document.getElementById('itemCount').textContent = itemCount;
    document.getElementById('subtotal').textContent = `$${total.toLocaleString('es-AR')}`;
    document.getElementById('total').textContent = `$${total.toLocaleString('es-AR')}`;
}

function increaseQuantity(productId) {
    const item = window.cart.items.find(i => i.id === productId);
    if (item && item.quantity < item.stock) {
        window.cart.updateQuantity(productId, item.quantity + 1);
        displayCartItems();
    } else {
        alert('Stock máximo alcanzado');
    }
}

function decreaseQuantity(productId) {
    const item = window.cart.items.find(i => i.id === productId);
    if (item) {
        window.cart.updateQuantity(productId, item.quantity - 1);
        displayCartItems();
    }
}

function updateQuantity(productId, quantity) {
    quantity = parseInt(quantity);
    if (quantity > 0) {
        window.cart.updateQuantity(productId, quantity);
        displayCartItems();
    }
}

function removeFromCart(productId) {
    if (confirm('¿Eliminar este producto del carrito?')) {
        window.cart.removeItem(productId);
        displayCartItems();
    }
}

function proceedToCheckout() {
    window.checkout.startCheckout();
}

// ==========================================
// USER SESSION
// ==========================================

function checkUserSession() {
    const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
    
    if (userData) {
        try {
            const user = JSON.parse(userData);
            showUserMenu(user);
            return;
        } catch (e) {
            console.error('Error al verificar sesión:', e);
        }
    }
    
    showAuthButtons();
}

function showUserMenu(user) {
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    
    if (authButtons && userMenu) {
        authButtons.classList.add('d-none');
        userMenu.classList.remove('d-none');
        
        const userName = document.getElementById('userName');
        if (userName) {
            const fullName = user.nombre && user.apellido 
                ? `${user.nombre} ${user.apellido}` 
                : user.email.split('@')[0];
            userName.textContent = fullName;
        }
        
        // Mostrar Panel Admin solo para administradores
        const adminPanelBtn = document.getElementById('adminPanelBtn');
        if (adminPanelBtn && user.email === 'lautaro1524arias@gmail.com') {
            adminPanelBtn.classList.remove('d-none');
        }
    }
}

function showAuthButtons() {
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    
    if (authButtons && userMenu) {
        authButtons.classList.remove('d-none');
        userMenu.classList.add('d-none');
    }
}

function logout() {
    localStorage.removeItem('userData');
    sessionStorage.removeItem('userData');
    window.location.href = '../index.html';
}

function showAccountModal() {
    const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
    if (userData) {
        try {
            const user = JSON.parse(userData);
            alert(`Mi Cuenta\n\nNombre: ${user.nombre} ${user.apellido}\nEmail: ${user.email}\nTeléfono: ${user.telefono || 'No especificado'}`);
        } catch (e) {
            console.error('Error al mostrar datos:', e);
        }
    }
}

// Event listeners
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });
}

const myAccountBtn = document.getElementById('myAccountBtn');
if (myAccountBtn) {
    myAccountBtn.addEventListener('click', function(e) {
        e.preventDefault();
        showAccountModal();
    });
}

const myOrdersBtn = document.getElementById('myOrdersBtn');
if (myOrdersBtn) {
    myOrdersBtn.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = 'mis-pedidos.html';
    });
}
