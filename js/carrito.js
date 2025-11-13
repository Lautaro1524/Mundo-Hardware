// ==========================================
// MUNDO HARDWARE - CARRITO DE COMPRAS
// ==========================================

class ShoppingCart {
    constructor() {
        this.items = this.loadCart();
        this.updateCartUI();
    }

    // Cargar carrito desde localStorage
    loadCart() {
        const stored = localStorage.getItem('mundohardware_cart');
        return stored ? JSON.parse(stored) : [];
    }

    // Guardar carrito en localStorage
    saveCart() {
        localStorage.setItem('mundohardware_cart', JSON.stringify(this.items));
        this.updateCartUI();
    }

    // Agregar producto al carrito
    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: parseFloat(product.price),
                image: product.image,
                brand: product.brand,
                category: product.category,
                quantity: quantity,
                stock: product.stock
            });
        }
        
        this.saveCart();
        this.showNotification(`${product.name} agregado al carrito`);
    }

    // Remover producto del carrito
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
    }

    // Actualizar cantidad de producto
    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId);
            } else if (quantity <= item.stock) {
                item.quantity = quantity;
                this.saveCart();
            } else {
                alert(`Stock máximo disponible: ${item.stock}`);
            }
        }
    }

    // Obtener total del carrito
    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // Obtener cantidad de items
    getItemCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }

    // Limpiar carrito
    clear() {
        this.items = [];
        this.saveCart();
    }

    // Actualizar badge del carrito en el navbar
    updateCartUI() {
        const badge = document.getElementById('cartBadge');
        const count = this.getItemCount();
        
        if (badge) {
            badge.textContent = count;
            if (count > 0) {
                badge.classList.remove('d-none');
            } else {
                badge.classList.add('d-none');
            }
        }
    }

    // Mostrar notificación
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.innerHTML = `
            <i class="bi bi-check-circle-fill"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Instancia global del carrito
window.cart = new ShoppingCart();

// ==========================================
// SISTEMA DE LIKES/CALIFICACIÓN
// ==========================================

class ProductRating {
    constructor() {
        this.likes = this.loadLikes();
    }

    // Cargar likes desde localStorage
    loadLikes() {
        const stored = localStorage.getItem('mundohardware_likes');
        return stored ? JSON.parse(stored) : {};
    }

    // Guardar likes
    saveLikes() {
        localStorage.setItem('mundohardware_likes', JSON.stringify(this.likes));
    }

    // Dar like a un producto
    likeProduct(productId, userId) {
        if (!this.likes[productId]) {
            this.likes[productId] = [];
        }

        // Verificar si el usuario ya dio like
        const userLiked = this.likes[productId].includes(userId);
        
        if (userLiked) {
            // Quitar like
            this.likes[productId] = this.likes[productId].filter(id => id !== userId);
        } else {
            // Agregar like
            this.likes[productId].push(userId);
        }
        
        this.saveLikes();
        this.updateProductRating(productId);
        
        return !userLiked; // Retorna true si se agregó el like
    }

    // Obtener cantidad de likes de un producto
    getLikeCount(productId) {
        return this.likes[productId] ? this.likes[productId].length : 0;
    }

    // Verificar si un usuario ya dio like
    hasUserLiked(productId, userId) {
        return this.likes[productId] ? this.likes[productId].includes(userId) : false;
    }

    // Calcular calificación basada en likes (1-5 estrellas)
    calculateRating(productId) {
        const likeCount = this.getLikeCount(productId);
        
        // Escala: 0-2 likes = 1★, 3-5 = 2★, 6-10 = 3★, 11-20 = 4★, 21+ = 5★
        if (likeCount === 0) return 1;
        if (likeCount <= 2) return 2;
        if (likeCount <= 5) return 3;
        if (likeCount <= 10) return 4;
        return 5;
    }

    // Actualizar calificación en localStorage de productos
    updateProductRating(productId) {
        const stored = localStorage.getItem('mundohardware_products');
        if (!stored) return;

        try {
            const products = JSON.parse(stored);
            const product = products.find(p => p.id == productId);
            
            if (product) {
                product.rating = this.calculateRating(productId);
                product.likes = this.getLikeCount(productId);
                localStorage.setItem('mundohardware_products', JSON.stringify(products));
            }
        } catch (e) {
            console.error('Error al actualizar rating:', e);
        }
    }
}

// Instancia global del sistema de rating
window.productRating = new ProductRating();

// ==========================================
// PROCESO DE CHECKOUT
// ==========================================

class Checkout {
    constructor() {
        this.userData = null;
        this.paymentMethod = null;
        this.shippingAddress = null;
    }

    // Iniciar proceso de checkout
    startCheckout() {
        // Verificar que haya items en el carrito
        if (window.cart.items.length === 0) {
            alert('El carrito está vacío');
            return;
        }

        // Verificar que el usuario esté logueado
        const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
        if (!userData) {
            alert('Debes iniciar sesión para continuar');
            window.location.href = 'pages/login.html';
            return;
        }

        this.userData = JSON.parse(userData);
        
        // Redirigir a página de checkout
        window.location.href = 'pages/checkout.html';
    }

    // Procesar orden
    processOrder(orderData) {
        const order = {
            id: Date.now(),
            userId: this.userData.email,
            items: window.cart.items,
            total: window.cart.getTotal(),
            paymentMethod: orderData.paymentMethod,
            shippingAddress: orderData.shippingAddress,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        // Guardar orden en localStorage
        this.saveOrder(order);

        // Limpiar carrito
        window.cart.clear();

        return order;
    }

    // Guardar orden
    saveOrder(order) {
        const orders = this.getOrders();
        orders.push(order);
        localStorage.setItem('mundohardware_orders', JSON.stringify(orders));
    }

    // Obtener todas las órdenes
    getOrders() {
        const stored = localStorage.getItem('mundohardware_orders');
        return stored ? JSON.parse(stored) : [];
    }

    // Obtener órdenes de un usuario
    getUserOrders(userEmail) {
        return this.getOrders().filter(order => order.userId === userEmail);
    }
}

// Instancia global de checkout
window.checkout = new Checkout();
