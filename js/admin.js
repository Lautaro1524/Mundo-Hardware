// ==========================================
// MUNDO HARDWARE - PANEL DE ADMINISTRACIÓN
// ==========================================

// Sistema de almacenamiento (LocalStorage para demo)
let products = [];
let currentEditingId = null;

// Credenciales de administrador
const ADMIN_EMAIL = 'lautaro1524arias@gmail.com';

document.addEventListener('DOMContentLoaded', function() {
    
    // Verificar autenticación
    if (!checkAdminAuth()) {
        return;
    }
    
    // Cargar productos desde localStorage
    loadProducts();
    
    // Inicializar dashboard
    updateDashboard();
    
    // Setup event listeners
    setupEventListeners();
    
    // Mostrar productos en tabla
    displayProductsTable();
    
    // Mostrar productos recientes
    displayRecentProducts();
    
    // Mostrar estadísticas de categorías
    displayCategoryStats();
    
    // Mostrar nombre del admin
    displayAdminInfo();
    
    // Inicializar menú móvil
    initMobileMenu();
});

// ==========================================
// AUTENTICACIÓN
// ==========================================

function checkAdminAuth() {
    // Verificar si hay sesión activa
    const userDataLocal = localStorage.getItem('userData');
    const userDataSession = sessionStorage.getItem('userData');
    const userData = userDataLocal || userDataSession;
    
    if (!userData) {
        // No hay sesión, redirigir al login
        showAccessDenied();
        return false;
    }
    
    const user = JSON.parse(userData);
    
    // Verificar si es administrador
    if (!user.isAdmin || user.email !== ADMIN_EMAIL) {
        showAccessDenied();
        return false;
    }
    
    // Sesión permanente - no expira hasta cerrar sesión manualmente
    return true;
}

function showAccessDenied() {
    document.body.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: center; min-height: 100vh; background: linear-gradient(135deg, #1a1a2e 0%, #0f0f1e 100%);">
            <div style="text-align: center; color: white; max-width: 500px; padding: 3rem;">
                <i class="bi bi-shield-lock-fill" style="font-size: 5rem; color: #dc3545; margin-bottom: 2rem;"></i>
                <h1 style="font-size: 2rem; margin-bottom: 1rem;">Acceso Denegado</h1>
                <p style="color: #adb5bd; margin-bottom: 2rem;">
                    No tienes permisos para acceder al panel de administración.
                    <br>Por favor, inicia sesión con una cuenta de administrador.
                </p>
                <a href="login.html" class="btn btn-primary" style="padding: 1rem 2rem; border-radius: 10px; text-decoration: none; display: inline-block;">
                    <i class="bi bi-box-arrow-in-right"></i> Ir al Login
                </a>
            </div>
        </div>
    `;
    
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 3000);
}

function showSessionExpired() {
    alert('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
    window.location.href = 'login.html';
}

function displayAdminInfo() {
    const userData = JSON.parse(localStorage.getItem('userData') || sessionStorage.getItem('userData'));
    if (userData) {
        const email = userData.email;
        const name = email.split('@')[0]; // Obtener parte antes del @
        document.getElementById('adminName').textContent = name;
    }
}

function logout() {
    localStorage.removeItem('userData');
    sessionStorage.removeItem('userData');
    window.location.href = 'login.html';
}

// ==========================================
// NAVEGACIÓN
// ==========================================

function setupEventListeners() {
    // Navegación del sidebar
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remover active de todos
            document.querySelectorAll('.sidebar-nav .nav-item').forEach(nav => {
                nav.classList.remove('active');
            });
            
            // Agregar active al clickeado
            this.classList.add('active');
            
            // Mostrar sección correspondiente
            const sectionId = this.dataset.section;
            showSection(sectionId);
        });
    });
    
    // Form de agregar producto
    const addForm = document.getElementById('addProductForm');
    if (addForm) {
        addForm.addEventListener('submit', handleAddProduct);
    }
    
    // Preview de imagen
    const imageInput = document.getElementById('productImage');
    if (imageInput) {
        imageInput.addEventListener('change', handleImagePreview);
    }
    
    // Búsqueda en tabla
    const searchInput = document.getElementById('searchProduct');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            filterProductsTable(this.value);
        });
    }
    
    // Filtros
    document.getElementById('filterCategory')?.addEventListener('change', applyTableFilters);
    document.getElementById('filterStock')?.addEventListener('change', applyTableFilters);
}

function showSection(sectionId) {
    // Ocultar todas las secciones
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar la sección seleccionada
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
    }
    
    // Actualizar título
    const titles = {
        'dashboard': 'Dashboard',
        'productos': 'Gestión de Productos',
        'agregar': 'Agregar Nuevo Producto',
        'categorias-admin': 'Estadísticas por Categoría',
        'configuracion': 'Configuración del Sistema'
    };
    
    const subtitles = {
        'dashboard': 'Resumen general del sistema',
        'productos': 'Ver y editar todos los productos',
        'agregar': 'Completa el formulario para agregar un producto',
        'categorias-admin': 'Análisis de productos por categoría',
        'configuracion': 'Ajustes generales del sitio web'
    };
    
    document.getElementById('sectionTitle').textContent = titles[sectionId] || 'Panel';
    document.getElementById('sectionSubtitle').textContent = subtitles[sectionId] || '';
}

// ==========================================
// GESTIÓN DE PRODUCTOS
// ==========================================

function loadProducts() {
    const stored = localStorage.getItem('mundohardware_products');
    if (stored) {
        try {
            products = JSON.parse(stored);
            console.log('✅ Productos cargados desde localStorage:', products.length);
            
            // Verificar que las imágenes estén presentes
            products.forEach((p, index) => {
                if (!p.image || p.image === '') {
                    console.warn(`⚠️ Producto ${index + 1} (${p.name}) no tiene imagen`);
                    p.image = '../img/producto-demo.jpg'; // Imagen por defecto
                }
            });
        } catch (e) {
            console.error('❌ Error al cargar productos:', e);
            products = [];
        }
    } else {
        // Productos de ejemplo iniciales
        console.log('ℹ️ No hay productos guardados, creando productos de ejemplo');
        products = [
            {
                id: Date.now() + 1,
                name: 'RTX 4090',
                category: 'placas',
                brand: 'nvidia',
                price: 1599,
                description: 'Placa de video de última generación',
                image: '../img/producto-demo.jpg',
                stock: 5,
                inStock: true,
                onSale: false,
                rating: 5,
                discount: 0,
                views: 245,
                createdAt: new Date().toISOString()
            },
            {
                id: Date.now() + 2,
                name: 'Ryzen 9 7950X',
                category: 'computadoras',
                brand: 'amd',
                price: 549,
                description: 'Procesador AMD de alto rendimiento',
                image: '../img/producto-demo.jpg',
                stock: 10,
                inStock: true,
                onSale: true,
                rating: 5,
                discount: 15,
                views: 189,
                createdAt: new Date().toISOString()
            }
        ];
        saveProducts();
    }
}

function saveProducts() {
    try {
        const productsJson = JSON.stringify(products);
        localStorage.setItem('mundohardware_products', productsJson);
        console.log('✅ Productos guardados:', products.length, 'productos');
        console.log('📦 Tamaño total:', Math.round(productsJson.length / 1024), 'KB');
        
        // También actualizar en categorias.js si existe
        if (typeof window.productsData !== 'undefined') {
            window.productsData = [...products];
        }
    } catch (e) {
        console.error('❌ Error al guardar productos:', e);
        if (e.name === 'QuotaExceededError') {
            showNotification('Error: El almacenamiento está lleno. Las imágenes son muy grandes.', 'danger');
        } else {
            showNotification('Error al guardar los productos: ' + e.message, 'danger');
        }
        throw e;
    }
}

function handleAddProduct(e) {
    e.preventDefault();
    
    if (!this.checkValidity()) {
        e.stopPropagation();
        this.classList.add('was-validated');
        return;
    }
    
    // Obtener valores del formulario
    const imageFile = document.getElementById('productImage').files[0];
    
    if (!imageFile) {
        showNotification('Por favor selecciona una imagen', 'warning');
        return;
    }
    
    // Leer imagen y comprimirla
    const reader = new FileReader();
    reader.onload = function(event) {
        // Comprimir imagen antes de guardar
        compressImage(event.target.result, 800, 800, 0.8, function(compressedImage) {
            const product = {
                id: Date.now(),
                name: document.getElementById('productName').value,
                category: document.getElementById('productCategory').value,
                brand: document.getElementById('productBrand').value.toLowerCase(),
                price: parseFloat(document.getElementById('productPrice').value),
                description: document.getElementById('productDescription').value,
                image: compressedImage, // Base64 comprimido
                stock: parseInt(document.getElementById('productStock').value) || 0,
                inStock: document.getElementById('productInStock').checked,
                onSale: document.getElementById('productOnSale').checked,
                inOffer: document.getElementById('productFeaturedOffer').checked, // Para carrusel de ofertas
                isFeatured: document.getElementById('productFeatured').checked, // Para productos destacados
                rating: parseInt(document.getElementById('productRating').value),
                discount: parseInt(document.getElementById('productDiscount').value) || 0,
                views: 0,
                createdAt: new Date().toISOString()
            };
            
            try {
                // Agregar producto
                products.push(product);
                saveProducts();
                
                // Actualizar UI
                updateDashboard();
                displayProductsTable();
                displayRecentProducts();
                displayCategoryStats();
                
                // Limpiar formulario
                resetProductForm();
                
                // Mostrar éxito
                showNotification('¡Producto agregado exitosamente!', 'success');
                
                // Ir a la sección de productos
                document.querySelector('[data-section="productos"]').click();
            } catch (e) {
                console.error('Error al guardar producto:', e);
                showNotification('Error al guardar el producto. La imagen puede ser muy grande.', 'danger');
            }
        });
    };
    
    reader.readAsDataURL(imageFile);
}

function handleImagePreview(e) {
    const file = e.target.files[0];
    
    if (file) {
        // Validar tamaño (5MB máximo)
        if (file.size > 5 * 1024 * 1024) {
            showNotification('La imagen es muy grande. Máximo 5MB', 'danger');
            e.target.value = '';
            return;
        }
        
        // Validar tipo
        if (!file.type.startsWith('image/')) {
            showNotification('Por favor selecciona una imagen válida', 'danger');
            e.target.value = '';
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(event) {
            const preview = document.getElementById('imagePreview');
            const img = document.getElementById('previewImg');
            
            img.src = event.target.result;
            preview.classList.remove('d-none');
        };
        reader.readAsDataURL(file);
    }
}

function removeImage() {
    document.getElementById('productImage').value = '';
    document.getElementById('imagePreview').classList.add('d-none');
    document.getElementById('previewImg').src = '';
}

function resetProductForm() {
    const form = document.getElementById('addProductForm');
    form.reset();
    form.classList.remove('was-validated');
    removeImage();
}

// ==========================================
// DASHBOARD
// ==========================================

function updateDashboard() {
    const total = products.length;
    const inStock = products.filter(p => p.inStock).length;
    const onSale = products.filter(p => p.onSale).length;
    const totalViews = products.reduce((sum, p) => sum + (p.views || 0), 0);
    
    document.getElementById('totalProducts').textContent = total;
    document.getElementById('inStockProducts').textContent = inStock;
    document.getElementById('onSaleProducts').textContent = onSale;
    document.getElementById('totalViews').textContent = totalViews;
}

function displayRecentProducts() {
    const recent = [...products]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    const container = document.getElementById('recentProductsList');
    
    if (recent.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-inbox"></i>
                <h5>No hay productos todavía</h5>
                <p>Comienza agregando tu primer producto</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = recent.map(product => `
        <div class="d-flex align-items-center justify-content-between mb-3 pb-3 border-bottom">
            <div class="d-flex align-items-center">
                <img src="${product.image}" alt="${product.name}" class="product-img-small me-3">
                <div>
                    <h6 class="mb-0">${product.name}</h6>
                    <small class="text-muted">${formatCategory(product.category)}</small>
                </div>
            </div>
            <div class="text-end">
                <div class="fw-bold text-primary">$${product.price}</div>
                <small class="text-muted">${formatDate(product.createdAt)}</small>
            </div>
        </div>
    `).join('');
}

// ==========================================
// TABLA DE PRODUCTOS
// ==========================================

function displayProductsTable() {
    const tbody = document.getElementById('productsTableBody');
    
    if (products.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-5">
                    <div class="empty-state">
                        <i class="bi bi-inbox"></i>
                        <h5>No hay productos</h5>
                        <p>Comienza agregando tu primer producto</p>
                        <button class="btn btn-primary mt-3" onclick="showAddProductForm()">
                            <i class="bi bi-plus-circle"></i> Agregar Producto
                        </button>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    console.log('🎨 Mostrando', products.length, 'productos en tabla');
    
    tbody.innerHTML = products.map(product => {
        const hasImage = product.image && product.image !== '' && product.image !== '../img/producto-demo.jpg';
        const imageType = hasImage ? (product.image.startsWith('data:') ? 'base64' : 'url') : 'default';
        console.log(`- ${product.name}: imagen tipo ${imageType}`);
        
        return `
        <tr>
            <td>${product.id}</td>
            <td>
                <img src="${product.image || '../img/producto-demo.jpg'}" alt="${product.name}" class="product-img-small" onerror="this.src='../img/producto-demo.jpg'">
            </td>
            <td>
                <strong>${product.name}</strong><br>
                <small class="text-muted">${product.brand}</small>
                ${product.inOffer ? '<br><span class="badge bg-warning" style="font-size: 9px;"><i class="bi bi-star-fill"></i> Oferta Destacada</span>' : ''}
                ${product.isFeatured ? '<br><span class="badge bg-primary" style="font-size: 9px;"><i class="bi bi-award-fill"></i> Destacado</span>' : ''}
            </td>
            <td>${formatCategory(product.category)}</td>
            <td class="fw-bold text-primary">$${product.price}</td>
            <td>
                <span class="badge ${product.inStock ? 'bg-success' : 'bg-secondary'}">
                    ${product.inStock ? 'En Stock' : 'Agotado'}
                </span>
                <br>
                <small class="text-muted">${product.stock} unidades</small>
            </td>
            <td>
                ${product.onSale ? 
                    `<span class="badge bg-warning">-${product.discount}%</span>` : 
                    '<span class="text-muted">No</span>'
                }
            </td>
            <td>
                <button class="btn btn-sm btn-primary action-btn" onclick="editProduct(${product.id})" title="Editar">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger action-btn" onclick="deleteProduct(${product.id})" title="Eliminar">
                    <i class="bi bi-trash"></i>
                </button>
                <button class="btn btn-sm btn-info action-btn" onclick="duplicateProduct(${product.id})" title="Duplicar">
                    <i class="bi bi-files"></i>
                </button>
            </td>
        </tr>
    `}).join('');
}

function filterProductsTable(searchTerm) {
    const rows = document.querySelectorAll('#productsTableBody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        if (text.includes(searchTerm.toLowerCase())) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function applyTableFilters() {
    const category = document.getElementById('filterCategory').value;
    const stock = document.getElementById('filterStock').value;
    
    let filtered = [...products];
    
    if (category !== 'all') {
        filtered = filtered.filter(p => p.category === category);
    }
    
    if (stock === 'instock') {
        filtered = filtered.filter(p => p.inStock);
    } else if (stock === 'outstock') {
        filtered = filtered.filter(p => !p.inStock);
    }
    
    // Temporalmente reemplazar products y mostrar
    const temp = products;
    products = filtered;
    displayProductsTable();
    products = temp;
}

function clearProductFilters() {
    document.getElementById('searchProduct').value = '';
    document.getElementById('filterCategory').value = 'all';
    document.getElementById('filterStock').value = 'all';
    displayProductsTable();
}

// ==========================================
// EDITAR PRODUCTO
// ==========================================

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    currentEditingId = id;
    
    // Llenar formulario de edición
    const formContent = `
        <div class="row">
            <div class="col-md-8 mb-3">
                <label class="form-label">Nombre del Producto</label>
                <input type="text" class="form-control" id="editName" value="${product.name}">
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Precio (USD)</label>
                <input type="number" class="form-control" id="editPrice" value="${product.price}">
            </div>
        </div>
        <div class="row">
            <div class="col-md-6 mb-3">
                <label class="form-label">Categoría</label>
                <select class="form-select" id="editCategory">
                    <option value="computadoras" ${product.category === 'computadoras' ? 'selected' : ''}>Computadoras</option>
                    <option value="notebooks" ${product.category === 'notebooks' ? 'selected' : ''}>Notebooks</option>
                    <option value="placas" ${product.category === 'placas' ? 'selected' : ''}>Placas de Video</option>
                    <option value="monitores" ${product.category === 'monitores' ? 'selected' : ''}>Monitores</option>
                    <option value="perifericos" ${product.category === 'perifericos' ? 'selected' : ''}>Periféricos</option>
                    <option value="gabinetes" ${product.category === 'gabinetes' ? 'selected' : ''}>Gabinetes</option>
                </select>
            </div>
            <div class="col-md-6 mb-3">
                <label class="form-label">Marca</label>
                <input type="text" class="form-control" id="editBrand" value="${product.brand}">
            </div>
        </div>
        <div class="mb-3">
            <label class="form-label">Descripción</label>
            <textarea class="form-control" id="editDescription" rows="3">${product.description || ''}</textarea>
        </div>
        <div class="row">
            <div class="col-md-4 mb-3">
                <label class="form-label">Stock</label>
                <input type="number" class="form-control" id="editStock" value="${product.stock}">
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Rating</label>
                <select class="form-select" id="editRating">
                    <option value="5" ${product.rating === 5 ? 'selected' : ''}>5 Estrellas</option>
                    <option value="4" ${product.rating === 4 ? 'selected' : ''}>4 Estrellas</option>
                    <option value="3" ${product.rating === 3 ? 'selected' : ''}>3 Estrellas</option>
                    <option value="2" ${product.rating === 2 ? 'selected' : ''}>2 Estrellas</option>
                    <option value="1" ${product.rating === 1 ? 'selected' : ''}>1 Estrella</option>
                </select>
            </div>
            <div class="col-md-4 mb-3">
                <label class="form-label">Descuento (%)</label>
                <input type="number" class="form-control" id="editDiscount" value="${product.discount}">
            </div>
        </div>
        <div class="row">
            <div class="col-md-6">
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="editInStock" ${product.inStock ? 'checked' : ''}>
                    <label class="form-check-label">Disponible en stock</label>
                </div>
            </div>
            <div class="col-md-6">
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="editOnSale" ${product.onSale ? 'checked' : ''}>
                    <label class="form-check-label">En oferta</label>
                </div>
            </div>
            <div class="col-md-6">
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="editInOffer" ${product.inOffer ? 'checked' : ''}>
                    <label class="form-check-label"><i class="bi bi-star-fill text-warning"></i> Oferta Destacada (Carrusel)</label>
                </div>
            </div>
            <div class="col-md-6">
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="editIsFeatured" ${product.isFeatured ? 'checked' : ''}>
                    <label class="form-check-label"><i class="bi bi-award-fill text-primary"></i> Producto Destacado</label>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('editFormContent').innerHTML = formContent;
    
    // Mostrar modal
    const modal = new bootstrap.Modal(document.getElementById('editProductModal'));
    modal.show();
}

function updateProduct() {
    const product = products.find(p => p.id === currentEditingId);
    if (!product) return;
    
    // Actualizar datos
    product.name = document.getElementById('editName').value;
    product.price = parseFloat(document.getElementById('editPrice').value);
    product.category = document.getElementById('editCategory').value;
    product.brand = document.getElementById('editBrand').value;
    product.description = document.getElementById('editDescription').value;
    product.stock = parseInt(document.getElementById('editStock').value);
    product.rating = parseInt(document.getElementById('editRating').value);
    product.discount = parseInt(document.getElementById('editDiscount').value);
    product.inStock = document.getElementById('editInStock').checked;
    product.onSale = document.getElementById('editOnSale').checked;
    product.inOffer = document.getElementById('editInOffer').checked;
    product.isFeatured = document.getElementById('editIsFeatured').checked;
    
    saveProducts();
    updateDashboard();
    displayProductsTable();
    displayRecentProducts();
    displayCategoryStats();
    
    // Cerrar modal
    bootstrap.Modal.getInstance(document.getElementById('editProductModal')).hide();
    
    showNotification('Producto actualizado exitosamente', 'success');
}

// ==========================================
// ELIMINAR PRODUCTO
// ==========================================

function deleteProduct(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) {
        return;
    }
    
    products = products.filter(p => p.id !== id);
    saveProducts();
    
    updateDashboard();
    displayProductsTable();
    displayRecentProducts();
    displayCategoryStats();
    
    showNotification('Producto eliminado exitosamente', 'success');
}

// ==========================================
// DUPLICAR PRODUCTO
// ==========================================

function duplicateProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    const newProduct = {
        ...product,
        id: Date.now(),
        name: product.name + ' (Copia)',
        createdAt: new Date().toISOString()
    };
    
    products.push(newProduct);
    saveProducts();
    
    updateDashboard();
    displayProductsTable();
    displayRecentProducts();
    
    showNotification('Producto duplicado exitosamente', 'success');
}

// ==========================================
// CATEGORÍAS
// ==========================================

function displayCategoryStats() {
    const stats = {};
    
    products.forEach(product => {
        if (!stats[product.category]) {
            stats[product.category] = 0;
        }
        stats[product.category]++;
    });
    
    const container = document.getElementById('categoryStats');
    
    if (Object.keys(stats).length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-tags"></i>
                <h5>No hay estadísticas todavía</h5>
            </div>
        `;
        return;
    }
    
    container.innerHTML = Object.entries(stats).map(([category, count]) => `
        <div class="category-stat-item">
            <div>
                <h6>${formatCategory(category)}</h6>
                <small class="text-muted">${count} producto${count !== 1 ? 's' : ''}</small>
            </div>
            <div class="count">${count}</div>
        </div>
    `).join('');
}

// ==========================================
// CONFIGURACIÓN
// ==========================================

function saveSettings() {
    const whatsapp = document.getElementById('whatsappNumber').value;
    const email = document.getElementById('contactEmail').value;
    
    localStorage.setItem('mundohardware_whatsapp', whatsapp);
    localStorage.setItem('mundohardware_email', email);
    
    showNotification('Configuración guardada exitosamente', 'success');
}

// ==========================================
// UTILIDADES
// ==========================================

function showAddProductForm() {
    document.querySelector('[data-section="agregar"]').click();
}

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

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Hoy';
    if (days === 1) return 'Ayer';
    if (days < 7) return `Hace ${days} días`;
    
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show notification-toast`;
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ==========================================
// EXPORTAR/IMPORTAR (Futuro)
// ==========================================

function exportProducts() {
    const dataStr = JSON.stringify(products, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `productos_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

// ==========================================
// MENÚ MÓVIL
// ==========================================

function initMobileMenu() {
    // Crear botón toggle si no existe
    const topbar = document.querySelector('.admin-topbar');
    if (!topbar) return;
    
    // Verificar si ya existe el botón
    if (document.querySelector('.menu-toggle')) return;
    
    // Crear botón hamburguesa
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'menu-toggle';
    toggleBtn.innerHTML = '<i class="bi bi-list"></i>';
    toggleBtn.setAttribute('aria-label', 'Toggle Menu');
    
    // Insertar al inicio del topbar
    topbar.insertBefore(toggleBtn, topbar.firstChild);
    
    // Crear overlay
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
    
    // Event listeners
    const sidebar = document.querySelector('.admin-sidebar');
    
    toggleBtn.addEventListener('click', function() {
        sidebar.classList.toggle('show');
        overlay.classList.toggle('show');
        
        // Cambiar icono
        const icon = this.querySelector('i');
        if (sidebar.classList.contains('show')) {
            icon.className = 'bi bi-x-lg';
        } else {
            icon.className = 'bi bi-list';
        }
    });
    
    // Cerrar al hacer click en overlay
    overlay.addEventListener('click', function() {
        sidebar.classList.remove('show');
        overlay.classList.remove('show');
        toggleBtn.querySelector('i').className = 'bi bi-list';
    });
    
    // Cerrar al hacer click en un link del menú
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // En móvil, cerrar el sidebar
            if (window.innerWidth <= 992) {
                sidebar.classList.remove('show');
                overlay.classList.remove('show');
                toggleBtn.querySelector('i').className = 'bi bi-list';
            }
        });
    });
    
    // Cerrar al cambiar tamaño de ventana
    window.addEventListener('resize', function() {
        if (window.innerWidth > 992) {
            sidebar.classList.remove('show');
            overlay.classList.remove('show');
            toggleBtn.querySelector('i').className = 'bi bi-list';
        }
    });
}

// ==========================================
// COMPRESIÓN DE IMÁGENES
// ==========================================

function compressImage(base64Str, maxWidth, maxHeight, quality, callback) {
    const img = new Image();
    
    img.onload = function() {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Calcular nuevas dimensiones manteniendo el aspect ratio
        if (width > height) {
            if (width > maxWidth) {
                height *= maxWidth / width;
                width = maxWidth;
            }
        } else {
            if (height > maxHeight) {
                width *= maxHeight / height;
                height = maxHeight;
            }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convertir a base64 con calidad especificada
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        
        console.log('Tamaño original:', base64Str.length, 'bytes');
        console.log('Tamaño comprimido:', compressedBase64.length, 'bytes');
        console.log('Reducción:', Math.round((1 - compressedBase64.length / base64Str.length) * 100) + '%');
        
        callback(compressedBase64);
    };
    
    img.onerror = function() {
        console.error('Error al cargar imagen para comprimir');
        callback(base64Str); // Devolver imagen original si falla
    };
    
    img.src = base64Str;
}

