// ==========================================
// MUNDO HARDWARE - DETALLE DE PRODUCTO
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    
    // Verificar sesión de usuario
    checkUserSession();
    
    // Obtener ID del producto desde la URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (productId) {
        loadProductDetail(productId);
    } else {
        showError('No se encontró el producto');
    }
});

// ==========================================
// CARGAR DETALLE DEL PRODUCTO
// ==========================================

function loadProductDetail(productId) {
    // Obtener productos desde localStorage
    const stored = localStorage.getItem('mundohardware_products');
    
    if (!stored) {
        showError('No se encontraron productos');
        return;
    }
    
    try {
        const products = JSON.parse(stored);
        const product = products.find(p => p.id == productId);
        
        if (!product) {
            showError('Producto no encontrado');
            return;
        }
        
        displayProductDetail(product);
        loadRelatedProducts(product.category, productId);
        
    } catch (e) {
        console.error('Error al cargar producto:', e);
        showError('Error al cargar el producto');
    }
}

// ==========================================
// MOSTRAR DETALLE DEL PRODUCTO
// ==========================================

function displayProductDetail(product) {
    // Breadcrumb
    document.getElementById('breadcrumbCategory').textContent = formatCategory(product.category);
    
    // Badges
    const badgesContainer = document.getElementById('productBadges');
    badgesContainer.innerHTML = '';
    
    if (product.inOffer) {
        badgesContainer.innerHTML += '<span class="badge bg-danger">¡OFERTA!</span>';
    }
    
    if (product.isFeatured) {
        badgesContainer.innerHTML += '<span class="badge bg-primary">DESTACADO</span>';
    }
    
    if (product.stock > 0) {
        badgesContainer.innerHTML += '<span class="badge bg-success">DISPONIBLE</span>';
    } else {
        badgesContainer.innerHTML += '<span class="badge bg-secondary">AGOTADO</span>';
    }
    
    // Imagen principal
    document.getElementById('mainImage').src = product.image || '../img/producto-demo.jpg';
    document.getElementById('mainImage').alt = product.name;
    
    // SKU & Brand
    document.getElementById('productSKU').textContent = `SKU: ${product.id}`;
    document.getElementById('productBrand').textContent = (product.brand || 'Genérico').toUpperCase();
    
    // Título
    document.getElementById('productTitle').textContent = product.name;
    
    // Rating
    const rating = product.rating || 5;
    const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
    document.getElementById('productRating').innerHTML = `
        <span class="stars">${stars}</span>
        <span class="rating-text">(${rating}.0)</span>
    `;
    
    // Stock
    const stockElement = document.getElementById('productStock');
    if (product.stock > 0) {
        stockElement.innerHTML = `
            <i class="bi bi-check-circle-fill text-success"></i>
            <span class="text-success fw-bold">Stock disponible (${product.stock} unidades)</span>
        `;
    } else {
        stockElement.innerHTML = `
            <i class="bi bi-x-circle-fill text-danger"></i>
            <span class="text-danger fw-bold">Sin stock</span>
        `;
    }
    
    // Precio
    const price = parseFloat(product.price);
    const discountPrice = product.discount ? price * (1 - product.discount / 100) : price;
    
    document.getElementById('productPrice').textContent = `$${discountPrice.toLocaleString('es-AR')}`;
    
    if (product.discount > 0) {
        document.getElementById('priceDetails').innerHTML = `
            <small class="text-muted">Incluye ${product.discount}% de descuento</small><br>
            <small class="text-muted">Precio normal: <del>$${price.toLocaleString('es-AR')}</del></small>
        `;
    } else {
        document.getElementById('priceDetails').innerHTML = `
            <small class="text-muted">Mejor precio disponible</small><br>
            <small class="text-muted">por pago con depósito o transferencia</small>
        `;
    }
    
    // Cuotas
    const installmentPrice = Math.ceil(price / 6);
    document.getElementById('installmentPrice').textContent = `$${installmentPrice.toLocaleString('es-AR')}`;
    
    // Descripción
    document.getElementById('productDescription').textContent = product.description || 'Sin descripción disponible.';
    
    // Especificaciones
    displaySpecifications(product);
    
    // Botones de acción
    setupActionButtons(product);
    
    // Actualizar título de la página
    document.title = `${product.name} - Mundo Hardware`;
}

// ==========================================
// ESPECIFICACIONES
// ==========================================

function displaySpecifications(product) {
    const specsTable = document.getElementById('specsTable');
    
    const specs = [
        { label: 'Categoría', value: formatCategory(product.category) },
        { label: 'Marca', value: (product.brand || 'Genérico').toUpperCase() },
        { label: 'Modelo', value: product.name },
        { label: 'Precio', value: `$${parseFloat(product.price).toLocaleString('es-AR')}` },
        { label: 'Stock', value: product.stock > 0 ? `${product.stock} unidades` : 'Sin stock' },
        { label: 'Rating', value: `${product.rating || 5}/5 estrellas` },
        { label: 'Garantía', value: '12 meses' },
        { label: 'Condición', value: 'Nuevo' },
        { label: 'Envío', value: 'A todo el país' }
    ];
    
    if (product.discount > 0) {
        specs.push({ label: 'Descuento', value: `${product.discount}%` });
    }
    
    specsTable.innerHTML = specs.map(spec => `
        <tr>
            <td>${spec.label}</td>
            <td>${spec.value}</td>
        </tr>
    `).join('');
}

// ==========================================
// PRODUCTOS RELACIONADOS
// ==========================================

function loadRelatedProducts(category, currentId) {
    const stored = localStorage.getItem('mundohardware_products');
    
    if (!stored) return;
    
    try {
        const products = JSON.parse(stored);
        const related = products
            .filter(p => p.category === category && p.id != currentId && p.stock > 0)
            .slice(0, 4);
        
        if (related.length === 0) {
            document.getElementById('relatedProducts').innerHTML = `
                <div class="col-12 text-center text-muted">
                    <p>No hay productos relacionados disponibles</p>
                </div>
            `;
            return;
        }
        
        const container = document.getElementById('relatedProducts');
        container.innerHTML = related.map(product => `
            <div class="col-lg-3 col-md-6">
                <div class="related-product-card" onclick="window.location.href='producto-detalle.html?id=${product.id}'">
                    <img src="${product.image || '../img/producto-demo.jpg'}" alt="${product.name}">
                    <h6>${product.name}</h6>
                    <p class="text-muted mb-2">${(product.brand || 'Genérico').toUpperCase()}</p>
                    <div class="price">$${parseFloat(product.price).toLocaleString('es-AR')}</div>
                </div>
            </div>
        `).join('');
        
    } catch (e) {
        console.error('Error al cargar productos relacionados:', e);
    }
}

// ==========================================
// BOTONES DE ACCIÓN
// ==========================================

function setupActionButtons(product) {
    // Botón WhatsApp
    document.getElementById('consultarBtn').addEventListener('click', function() {
        const phoneNumber = '1234567890'; // Reemplazar con número real
        const message = `Hola! Estoy interesado en:\n\n${product.name}\nPrecio: $${parseFloat(product.price).toLocaleString('es-AR')}\nSKU: ${product.id}`;
        const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
        window.open(whatsappURL, '_blank');
    });
    
    // Botón Agregar al Carrito
    document.getElementById('comprarBtn').addEventListener('click', function() {
        window.cart.addItem(product);
    });
    
    // Botón de Like
    setupLikeButton(product);
}

// Setup Like Button
function setupLikeButton(product) {
    const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
    
    if (!userData) {
        // Usuario no logueado - no mostrar botón de like
        return;
    }
    
    const user = JSON.parse(userData);
    const userId = user.email;
    
    const hasLiked = window.productRating.hasUserLiked(product.id, userId);
    const likeCount = window.productRating.getLikeCount(product.id);
    
    // Agregar botón de like después de los botones de acción
    const actionsDiv = document.querySelector('.product-actions');
    const likeBtn = document.createElement('button');
    likeBtn.className = `like-button mt-3 w-100 ${hasLiked ? 'liked' : ''}`;
    likeBtn.innerHTML = `
        <i class="bi ${hasLiked ? 'bi-heart-fill' : 'bi-heart'}"></i>
        <span>Me gusta</span>
        <span class="like-count">(${likeCount})</span>
    `;
    
    likeBtn.addEventListener('click', function() {
        const liked = window.productRating.likeProduct(product.id, userId);
        const newCount = window.productRating.getLikeCount(product.id);
        
        if (liked) {
            likeBtn.classList.add('liked');
            likeBtn.querySelector('i').className = 'bi bi-heart-fill';
        } else {
            likeBtn.classList.remove('liked');
            likeBtn.querySelector('i').className = 'bi bi-heart';
        }
        
        likeBtn.querySelector('.like-count').textContent = `(${newCount})`;
        
        // Actualizar rating visual
        const rating = window.productRating.calculateRating(product.id);
        const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
        document.getElementById('productRating').innerHTML = `
            <span class="stars">${stars}</span>
            <span class="rating-text">(${rating}.0) - ${newCount} likes</span>
        `;
    });
    
    actionsDiv.appendChild(likeBtn);
}

// ==========================================
// UTILIDADES
// ==========================================

function formatCategory(category) {
    const categories = {
        'computadoras': 'Computadoras',
        'notebooks': 'Notebooks',
        'placas': 'Placas de Video',
        'monitores': 'Monitores',
        'perifericos': 'Periféricos',
        'gabinetes': 'Gabinetes'
    };
    return categories[category] || category;
}

function showError(message) {
    document.querySelector('.product-detail-section').innerHTML = `
        <div class="container text-center py-5">
            <i class="bi bi-exclamation-triangle" style="font-size: 4rem; color: #dc3545;"></i>
            <h2 class="mt-3">${message}</h2>
            <p class="text-muted">El producto que buscas no está disponible</p>
            <a href="categorias.html" class="btn btn-primary mt-3">
                <i class="bi bi-arrow-left"></i> Volver a Categorías
            </a>
        </div>
    `;
}

// ==========================================
// USER SESSION FUNCTIONS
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

// Event listeners para el menú de usuario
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
