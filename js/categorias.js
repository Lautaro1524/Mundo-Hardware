// ==========================================
// MUNDO HARDWARE - CATEGORÍAS Y FILTROS
// ==========================================

// Cargar productos desde localStorage (los que agregó el admin)
function loadProducts() {
    const stored = localStorage.getItem('mundohardware_products');
    if (stored) {
        try {
            const products = JSON.parse(stored);
            // Convertir formato del admin al formato de categorías
            return products.map(p => ({
                id: p.id,
                name: p.name,
                category: p.category,
                brand: p.brand || 'Genérico',
                price: parseFloat(p.price) || 0,
                image: p.image || '../img/producto-demo.jpg',
                stock: p.stock > 0,
                sale: p.inOffer || false,
                rating: 5,
                description: p.description || ''
            }));
        } catch (e) {
            console.error('Error al cargar productos:', e);
            return getDefaultProducts();
        }
    }
    return getDefaultProducts();
}

// Productos de ejemplo por defecto (si no hay productos en localStorage)
function getDefaultProducts() {
    return [
        { id: 1, name: 'RTX 4090', category: 'placas', brand: 'nvidia', price: 1599, image: '../img/producto-demo.jpg', stock: true, sale: false, rating: 5 },
        { id: 2, name: 'RTX 4070 Super', category: 'placas', brand: 'nvidia', price: 600, image: '../img/producto-demo.jpg', stock: true, sale: true, rating: 5 },
        { id: 3, name: 'RX 7900 XTX', category: 'placas', brand: 'amd', price: 899, image: '../img/producto-demo.jpg', stock: true, sale: false, rating: 4 },
        { id: 4, name: 'Intel Core i9-14900K', category: 'computadoras', brand: 'intel', price: 589, image: '../img/producto-demo.jpg', stock: true, sale: false, rating: 5 },
        { id: 5, name: 'Ryzen 9 7950X', category: 'computadoras', brand: 'amd', price: 549, image: '../img/producto-demo.jpg', stock: true, sale: true, rating: 5 },
        { id: 6, name: 'Monitor Gaming 27" 144Hz', category: 'monitores', brand: 'asus', price: 245, image: '../img/producto-demo.jpg', stock: true, sale: true, rating: 4 },
        { id: 7, name: 'Monitor OLED 32" 4K', category: 'monitores', brand: 'asus', price: 899, image: '../img/producto-demo.jpg', stock: true, sale: false, rating: 5 },
        { id: 8, name: 'Teclado Mecánico RGB', category: 'perifericos', brand: 'corsair', price: 80, image: '../img/producto-demo.jpg', stock: true, sale: true, rating: 4 },
        { id: 9, name: 'Mouse Gaming RGB 12000 DPI', category: 'perifericos', brand: 'corsair', price: 39, image: '../img/producto-demo.jpg', stock: true, sale: true, rating: 4 },
        { id: 10, name: 'Notebook Gaming RTX 4070', category: 'notebooks', brand: 'asus', price: 1799, image: '../img/producto-demo.jpg', stock: true, sale: false, rating: 5 },
        { id: 11, name: 'Notebook Business i7', category: 'notebooks', brand: 'intel', price: 1299, image: '../img/producto-demo.jpg', stock: true, sale: false, rating: 4 },
        { id: 12, name: 'Gabinete RGB ATX', category: 'gabinetes', brand: 'corsair', price: 86, image: '../img/producto-demo.jpg', stock: true, sale: true, rating: 4 },
        { id: 13, name: 'Gabinete Mini ITX', category: 'gabinetes', brand: 'corsair', price: 120, image: '../img/producto-demo.jpg', stock: false, sale: false, rating: 4 },
        { id: 14, name: 'PC Gaming Completa', category: 'computadoras', brand: 'intel', price: 1899, image: '../img/producto-demo.jpg', stock: true, sale: false, rating: 5 },
        { id: 15, name: 'Ryzen 7 7800X3D', category: 'computadoras', brand: 'amd', price: 383, image: '../img/producto-demo.jpg', stock: true, sale: true, rating: 5 },
    ];
}

const productsData = loadProducts();
let filteredProducts = [...productsData];
let currentPage = 1;
const productsPerPage = 9;
let viewMode = 'grid'; // 'grid' or 'list'

document.addEventListener('DOMContentLoaded', function() {

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================
    checkUserSession();
    initializePage();
    displayProducts();
    setupEventListeners();

    // ==========================================
    // FUNCIONES DE INICIALIZACIÓN
    // ==========================================
    function initializePage() {
        // Obtener categoría de URL
        const urlParams = new URLSearchParams(window.location.search);
        const category = urlParams.get('cat');
        
        if (category) {
            document.getElementById(`cat-${category}`).checked = true;
            updateCategoryHeader(category);
            applyFilters();
        } else {
            updateProductCount();
        }
    }

    function updateCategoryHeader(category) {
        const categoryTitles = {
            'computadoras': 'Computadoras',
            'notebooks': 'Notebooks',
            'placas': 'Placas de Video',
            'monitores': 'Monitores',
            'perifericos': 'Periféricos',
            'gabinetes': 'Gabinetes'
        };

        const categoryDescriptions = {
            'computadoras': 'PC completas y componentes para armar tu setup ideal',
            'notebooks': 'Laptops para trabajo, estudio y gaming',
            'placas': 'Las mejores GPUs para gaming y diseño',
            'monitores': 'Pantallas de alta calidad para todo uso',
            'perifericos': 'Mouse, teclados y accesorios gaming',
            'gabinetes': 'Cases para tu build perfecto'
        };

        if (category && categoryTitles[category]) {
            document.getElementById('categoryTitle').textContent = categoryTitles[category];
            document.getElementById('categoryDescription').textContent = categoryDescriptions[category];
        }
    }

    // ==========================================
    // EVENT LISTENERS
    // ==========================================
    function setupEventListeners() {
        // Aplicar filtros
        document.getElementById('applyFilters').addEventListener('click', applyFilters);

        // Limpiar filtros
        document.getElementById('clearFilters').addEventListener('click', clearFilters);

        // Cambio de categoría
        document.querySelectorAll('input[name="category"]').forEach(radio => {
            radio.addEventListener('change', applyFilters);
        });

        // Rango de precio
        document.getElementById('priceRange').addEventListener('input', function() {
            document.getElementById('maxPrice').textContent = '$' + this.value;
        });

        // Ordenar
        document.getElementById('sortBy').addEventListener('change', function() {
            sortProducts(this.value);
        });

        // Vista Grid/List
        document.getElementById('gridView').addEventListener('click', function() {
            viewMode = 'grid';
            this.classList.add('active');
            document.getElementById('listView').classList.remove('active');
            displayProducts();
        });

        document.getElementById('listView').addEventListener('click', function() {
            viewMode = 'list';
            this.classList.add('active');
            document.getElementById('gridView').classList.remove('active');
            displayProducts();
        });

        // Búsqueda
        document.getElementById('searchProducts').addEventListener('input', function() {
            searchProducts(this.value);
        });

        // Marca "Todas"
        document.getElementById('brand-all').addEventListener('change', function() {
            if (this.checked) {
                document.querySelectorAll('.brand-filter').forEach(cb => cb.checked = false);
            }
        });

        document.querySelectorAll('.brand-filter').forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                if (this.checked) {
                    document.getElementById('brand-all').checked = false;
                }
            });
        });
    }

    // ==========================================
    // FILTROS
    // ==========================================
    function applyFilters() {
        filteredProducts = [...productsData];

        // Filtro de categoría
        const selectedCategory = document.querySelector('input[name="category"]:checked').value;
        if (selectedCategory !== 'all') {
            filteredProducts = filteredProducts.filter(p => p.category === selectedCategory);
        }

        // Filtro de precio
        const maxPrice = parseInt(document.getElementById('priceRange').value);
        filteredProducts = filteredProducts.filter(p => p.price <= maxPrice);

        // Filtro de marca
        const brandAll = document.getElementById('brand-all').checked;
        if (!brandAll) {
            const selectedBrands = Array.from(document.querySelectorAll('.brand-filter:checked'))
                .map(cb => cb.value);
            
            if (selectedBrands.length > 0) {
                filteredProducts = filteredProducts.filter(p => selectedBrands.includes(p.brand));
            }
        }

        // Filtro de disponibilidad
        if (document.getElementById('inStock').checked && !document.getElementById('onSale').checked) {
            filteredProducts = filteredProducts.filter(p => p.stock);
        } else if (document.getElementById('onSale').checked && !document.getElementById('inStock').checked) {
            filteredProducts = filteredProducts.filter(p => p.sale);
        } else if (document.getElementById('onSale').checked && document.getElementById('inStock').checked) {
            filteredProducts = filteredProducts.filter(p => p.sale && p.stock);
        }

        currentPage = 1;
        displayProducts();
        updateProductCount();
    }

    function clearFilters() {
        // Resetear categoría
        document.getElementById('cat-all').checked = true;

        // Resetear precio
        document.getElementById('priceRange').value = 2000;
        document.getElementById('maxPrice').textContent = '$2000';

        // Resetear marcas
        document.getElementById('brand-all').checked = true;
        document.querySelectorAll('.brand-filter').forEach(cb => cb.checked = false);

        // Resetear disponibilidad
        document.getElementById('inStock').checked = true;
        document.getElementById('onSale').checked = false;

        // Aplicar filtros limpios
        applyFilters();
    }

    // ==========================================
    // BÚSQUEDA
    // ==========================================
    function searchProducts(searchTerm) {
        if (!searchTerm.trim()) {
            applyFilters();
            return;
        }

        filteredProducts = productsData.filter(product => 
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.brand.toLowerCase().includes(searchTerm.toLowerCase())
        );

        currentPage = 1;
        displayProducts();
        updateProductCount();
    }

    // ==========================================
    // ORDENAR
    // ==========================================
    function sortProducts(sortType) {
        switch(sortType) {
            case 'price-low':
                filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'newest':
                filteredProducts.sort((a, b) => b.id - a.id);
                break;
            default: // featured
                filteredProducts.sort((a, b) => b.rating - a.rating);
        }

        displayProducts();
    }

    // ==========================================
    // MOSTRAR PRODUCTOS
    // ==========================================
    function displayProducts() {
        const grid = document.getElementById('productsGrid');
        const startIndex = (currentPage - 1) * productsPerPage;
        const endIndex = startIndex + productsPerPage;
        const productsToShow = filteredProducts.slice(startIndex, endIndex);

        if (productsToShow.length === 0) {
            grid.innerHTML = `
                <div class="col-12 no-results">
                    <i class="bi bi-inbox"></i>
                    <h3>No se encontraron productos</h3>
                    <p>Intenta ajustar los filtros o buscar algo diferente</p>
                </div>
            `;
            document.getElementById('pagination').innerHTML = '';
            return;
        }

        if (viewMode === 'grid') {
            grid.className = 'row g-4';
            grid.innerHTML = productsToShow.map(product => createProductCardGrid(product)).join('');
        } else {
            grid.className = 'row g-3';
            grid.innerHTML = productsToShow.map(product => createProductCardList(product)).join('');
        }

        setupProductButtons();
        createPagination();
    }

    function createProductCardGrid(product) {
        const stars = '★'.repeat(product.rating) + '☆'.repeat(5 - product.rating);
        const stockBadge = product.stock ? '<span class="product-badge">En Stock</span>' : '<span class="product-badge out-of-stock">Agotado</span>';
        const saleBadge = product.sale ? '<div class="offer-badge">-25%</div>' : '';
        
        return `
            <div class="col-lg-4 col-md-6">
                <div class="product-card" style="cursor: pointer;" onclick="window.location.href='producto-detalle.html?id=${product.id}'">
                    ${stockBadge}
                    ${saleBadge}
                    <img src="${product.image}" alt="${product.name}" class="product-img">
                    <div class="product-info">
                        <h5>${product.name}</h5>
                        <p class="text-muted">${capitalizeFirst(product.brand)}</p>
                        <div class="product-rating">
                            ${stars}
                        </div>
                        <div class="price">
                            <span class="new-price">$${product.price}</span>
                        </div>
                        <button class="btn btn-primary w-100 contact-btn" data-product="${product.name}" data-price="${product.price}" onclick="event.stopPropagation();">
                            <i class="bi bi-whatsapp"></i> Consultar
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    function createProductCardList(product) {
        const stars = '★'.repeat(product.rating) + '☆'.repeat(5 - product.rating);
        const stockBadge = product.stock ? 'En Stock' : 'Agotado';
        
        return `
            <div class="col-12">
                <div class="product-card product-card-list" style="cursor: pointer;" onclick="window.location.href='producto-detalle.html?id=${product.id}'">
                    <img src="${product.image}" alt="${product.name}" class="product-img">
                    <div class="product-info p-4">
                        <div>
                            <h4>${product.name}</h4>
                            <p class="text-muted mb-2">${capitalizeFirst(product.brand)}</p>
                            <div class="product-rating mb-2">
                                ${stars}
                            </div>
                            <span class="badge bg-${product.stock ? 'success' : 'secondary'} mb-3">${stockBadge}</span>
                        </div>
                        <div class="d-flex align-items-center justify-content-between">
                            <div class="price mb-0">
                                <span class="new-price">$${product.price}</span>
                            </div>
                            <button class="btn btn-primary contact-btn" data-product="${product.name}" data-price="${product.price}" onclick="event.stopPropagation();">
                                <i class="bi bi-whatsapp"></i> Consultar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ==========================================
    // PAGINACIÓN
    // ==========================================
    function createPagination() {
        const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
        const pagination = document.getElementById('pagination');

        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let html = '';

        // Botón anterior
        html += `
            <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage - 1}">
                    <i class="bi bi-chevron-left"></i>
                </a>
            </li>
        `;

        // Números de página
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                html += `
                    <li class="page-item ${i === currentPage ? 'active' : ''}">
                        <a class="page-link" href="#" data-page="${i}">${i}</a>
                    </li>
                `;
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
        }

        // Botón siguiente
        html += `
            <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage + 1}">
                    <i class="bi bi-chevron-right"></i>
                </a>
            </li>
        `;

        pagination.innerHTML = html;

        // Event listeners para paginación
        pagination.querySelectorAll('.page-link').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                if (!this.parentElement.classList.contains('disabled')) {
                    currentPage = parseInt(this.dataset.page);
                    displayProducts();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            });
        });
    }

    // ==========================================
    // BOTONES DE CONTACTO
    // ==========================================
    function setupProductButtons() {
        document.querySelectorAll('.contact-btn').forEach(button => {
            button.addEventListener('click', function() {
                const productName = this.dataset.product;
                const productPrice = this.dataset.price;
                
                const phoneNumber = '1234567890'; // Reemplazar con número real
                const message = `Hola! Estoy interesado en: ${productName} - Precio: $${productPrice}`;
                const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
                
                window.open(whatsappURL, '_blank');
            });
        });
    }

    // ==========================================
    // UTILIDADES
    // ==========================================
    function updateProductCount() {
        document.getElementById('productCount').textContent = filteredProducts.length;
    }

    function capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    // ==========================================
    // USER SESSION FUNCTIONS
    // ==========================================

    function checkUserSession() {
        const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
        
        if (userData) {
            try {
                const user = JSON.parse(userData);
                
                // Sesión permanente - no expira hasta cerrar sesión manualmente
                showUserMenu(user);
                return;
                
            } catch (e) {
                console.error('Error al verificar sesión:', e);
            }
        }
        
        // No hay sesión - mostrar botones de auth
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
        localStorage.removeItem('sessionTime');
        sessionStorage.removeItem('userData');
        sessionStorage.removeItem('sessionTime');
        
        // Redirigir al index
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
            window.location.href = 'index.html';
        });
    }

    const myAccountBtn = document.getElementById('myAccountBtn');
    if (myAccountBtn) {
        myAccountBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showAccountModal();
        });
    }

});
