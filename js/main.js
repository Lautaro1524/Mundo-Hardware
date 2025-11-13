// ==========================================
// MUNDO HARDWARE - JAVASCRIPT PRINCIPAL
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    
    // ==========================================
    // USER SESSION MANAGEMENT
    // ==========================================
    checkUserSession();

    // ==========================================
    // LOAD DYNAMIC PRODUCTS
    // ==========================================
    loadDynamicProducts();

    // ==========================================
    // SCROLL ANIMATIONS
    // ==========================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    // Observar elementos para animación
    document.querySelectorAll('.category-card, .product-card').forEach(el => {
        el.classList.add('scroll-animate');
        observer.observe(el);
    });

    // ==========================================
    // SEARCH FUNCTIONALITY
    // ==========================================
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');

    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const searchTerm = searchInput.value.trim();
            
            if (searchTerm) {
                // Simular búsqueda
                showSearchResults(searchTerm);
            }
        });
    }

    function showSearchResults(term) {
        // Aquí podrías redirigir a una página de resultados
        alert(`Buscando: "${term}"\n\nEn una implementación real, esto mostraría los resultados de búsqueda.`);
        
        // Ejemplo de redirección:
        // window.location.href = `pages/busqueda.html?q=${encodeURIComponent(term)}`;
    }

    // ==========================================
    // CONTACT BUTTONS (WhatsApp)
    // ==========================================
    const contactButtons = document.querySelectorAll('.contact-btn');
    
    contactButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('h5').textContent;
            const productPrice = productCard.querySelector('.new-price').textContent;
            
            // Número de WhatsApp (reemplazar con el número real)
            const phoneNumber = '1234567890';
            const message = `Hola! Estoy interesado en: ${productName} - Precio: ${productPrice}`;
            const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
            
            window.open(whatsappURL, '_blank');
        });
    });

    // ==========================================
    // SMOOTH SCROLLING
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Ignorar enlaces con solo #
            if (href === '#' || href === '#!') {
                return;
            }
            
            e.preventDefault();
            const target = document.querySelector(href);
            
            if (target) {
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = target.offsetTop - navbarHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ==========================================
    // NAVBAR SCROLL EFFECT
    // ==========================================
    let lastScroll = 0;
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 100) {
            navbar.style.background = 'rgba(26, 26, 46, 0.98)';
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
        } else {
            navbar.style.background = '';
            navbar.style.boxShadow = '';
        }

        lastScroll = currentScroll;
    });

    // ==========================================
    // CAROUSEL AUTO CONTROLS
    // ==========================================
    const carousel = document.querySelector('#ofertasCarousel');
    if (carousel) {
        // Pausar en hover
        carousel.addEventListener('mouseenter', function() {
            const carouselInstance = bootstrap.Carousel.getInstance(carousel);
            if (carouselInstance) {
                carouselInstance.pause();
            }
        });

        carousel.addEventListener('mouseleave', function() {
            const carouselInstance = bootstrap.Carousel.getInstance(carousel);
            if (carouselInstance) {
                carouselInstance.cycle();
            }
        });
    }

    // ==========================================
    // PRODUCT CARD HOVER EFFECTS
    // ==========================================
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.zIndex = '10';
        });

        card.addEventListener('mouseleave', function() {
            this.style.zIndex = '';
        });
    });

    // ==========================================
    // CATEGORY CARD ANIMATIONS
    // ==========================================
    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', function() {
            const link = this.querySelector('a');
            if (link) {
                window.location.href = link.href;
            }
        });
    });

    // ==========================================
    // FORM VALIDATION HELPER
    // ==========================================
    window.validateForm = function(formId) {
        const form = document.getElementById(formId);
        if (!form) return false;

        let isValid = true;
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');

        inputs.forEach(input => {
            if (!input.value.trim()) {
                input.classList.add('is-invalid');
                isValid = false;
            } else {
                input.classList.remove('is-invalid');
                input.classList.add('is-valid');
            }
        });

        return isValid;
    };

    // ==========================================
    // SHOW NOTIFICATIONS
    // ==========================================
    window.showNotification = function(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} notification-toast`;
        notification.textContent = message;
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
    };

    // ==========================================
    // PARALLAX EFFECT ON HERO
    // ==========================================
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero-section');
        
        if (hero) {
            hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    });

    // ==========================================
    // LAZY LOADING IMAGES
    // ==========================================
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.add('loaded');
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    // ==========================================
    // PRICE FORMATTER
    // ==========================================
    window.formatPrice = function(price) {
        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    };

    // ==========================================
    // LOCAL STORAGE HELPERS
    // ==========================================
    window.saveToStorage = function(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('Error saving to localStorage:', e);
            return false;
        }
    };

    window.getFromStorage = function(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Error reading from localStorage:', e);
            return null;
        }
    };

    // ==========================================
    // CONSOLE WELCOME MESSAGE
    // ==========================================
    console.log('%c🖥️ Mundo Hardware', 'font-size: 20px; font-weight: bold; color: #007bff;');
    console.log('%c¡Bienvenido a tu tienda de hardware!', 'font-size: 14px; color: #6c757d;');
});

// ==========================================
// DYNAMIC PRODUCTS LOADING
// ==========================================

function loadDynamicProducts() {
    const stored = localStorage.getItem('mundohardware_products');
    if (!stored) return; // Si no hay productos, mantener los de ejemplo del HTML

    try {
        const products = JSON.parse(stored);
        if (products.length === 0) return;

        console.log('Productos cargados:', products);
        console.log('Productos destacados:', products.filter(p => p.isFeatured === true));
        console.log('Productos en oferta:', products.filter(p => p.inOffer === true));

        // Actualizar carrusel de ofertas
        updateOffersCarousel(products);

        // Actualizar productos destacados
        updateFeaturedProducts(products);

    } catch (e) {
        console.error('Error al cargar productos dinámicos:', e);
    }
}

function updateOffersCarousel(products) {
    const carouselInner = document.querySelector('#ofertasCarousel .carousel-inner');
    if (!carouselInner) return;

    // Filtrar productos en oferta
    const offersProducts = products.filter(p => p.inOffer === true);
    
    if (offersProducts.length === 0) {
        console.warn('No hay productos con inOffer = true');
        carouselInner.innerHTML = `
            <div class="carousel-item active">
                <div class="row">
                    <div class="col-12 text-center py-5">
                        <i class="bi bi-tag" style="font-size: 4rem; color: #adb5bd;"></i>
                        <h4 class="mt-3 text-muted">No hay ofertas destacadas</h4>
                        <p class="text-muted">Agrega productos desde el panel de administración y márcalos como ofertas destacadas.</p>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    console.log(`Mostrando ${offersProducts.length} productos en ofertas destacadas`);
    
    // Limpiar carousel
    carouselInner.innerHTML = '';

    // Crear slides (3 productos por slide)
    const slides = [];
    for (let i = 0; i < offersProducts.length; i += 3) {
        slides.push(offersProducts.slice(i, i + 3));
    }

    slides.forEach((slide, index) => {
        const isActive = index === 0 ? 'active' : '';
        const discount = Math.floor(Math.random() * 30) + 15; // Random 15-45%

        const slideHTML = `
            <div class="carousel-item ${isActive}">
                <div class="row">
                    ${slide.map(product => `
                        <div class="col-md-4">
                            <div class="product-card" style="cursor: pointer;" onclick="window.location.href='pages/producto-detalle.html?id=${product.id}'">
                                <div class="offer-badge">-${discount}%</div>
                                <img src="${product.image || '../img/producto-demo.jpg'}" alt="${product.name}" class="product-img">
                                <div class="product-info">
                                    <h5>${product.name}</h5>
                                    <p class="text-muted">${product.brand || 'Genérico'}</p>
                                    <div class="price">
                                        <span class="old-price">$${product.price}</span>
                                        <span class="new-price">$${product.offerPrice || Math.floor(product.price * (1 - discount / 100))}</span>
                                    </div>
                                    <button class="btn btn-primary w-100 contact-btn" onclick="event.stopPropagation();">
                                        <i class="bi bi-whatsapp"></i> Consultar
                                    </button>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        carouselInner.insertAdjacentHTML('beforeend', slideHTML);
    });

    // Actualizar indicadores
    const indicators = document.querySelector('#ofertasCarousel .carousel-indicators');
    if (indicators) {
        indicators.innerHTML = '';
        slides.forEach((_, index) => {
            const isActive = index === 0 ? 'active' : '';
            indicators.innerHTML += `<button type="button" data-bs-target="#ofertasCarousel" data-bs-slide-to="${index}" class="${isActive}"></button>`;
        });
    }

    // Re-inicializar event listeners de WhatsApp
    attachContactButtons();
}

function updateFeaturedProducts(products) {
    const featuredSection = document.getElementById('productosDestacados');
    if (!featuredSection) {
        console.error('No se encontró el contenedor #productosDestacados');
        return;
    }

    // Obtener productos marcados como destacados
    const featuredProducts = products.filter(p => p.isFeatured === true);
    
    // Si no hay productos destacados, mostrar mensaje
    if (featuredProducts.length === 0) {
        console.warn('No hay productos con isFeatured = true');
        featuredSection.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="bi bi-box-seam" style="font-size: 4rem; color: #adb5bd;"></i>
                <h4 class="mt-3 text-muted">No hay productos destacados</h4>
                <p class="text-muted">Agrega productos desde el panel de administración y márcalos como destacados.</p>
            </div>
        `;
        return;
    }

    console.log(`Mostrando ${featuredProducts.length} productos destacados`);
    
    // Limpiar y agregar productos
    featuredSection.innerHTML = '';

    featuredProducts.forEach(product => {
        const productHTML = `
            <div class="col-lg-3 col-md-4 col-sm-6">
                <div class="product-card" style="cursor: pointer;" onclick="window.location.href='pages/producto-detalle.html?id=${product.id}'">
                    <img src="${product.image || '../img/producto-demo.jpg'}" alt="${product.name}" class="product-img">
                    <div class="product-info">
                        <h5>${product.name}</h5>
                        <p class="text-muted">${product.brand || product.category}</p>
                        <div class="price">
                            <span class="new-price">$${product.price}</span>
                        </div>
                        <button class="btn btn-primary w-100 contact-btn" onclick="event.stopPropagation();">
                            <i class="bi bi-whatsapp"></i> Consultar
                        </button>
                    </div>
                </div>
            </div>
        `;
        featuredSection.insertAdjacentHTML('beforeend', productHTML);
    });

    // Re-inicializar event listeners de WhatsApp
    attachContactButtons();
}

function attachContactButtons() {
    const contactButtons = document.querySelectorAll('.contact-btn');
    
    contactButtons.forEach(button => {
        // Remover event listener anterior si existe
        button.replaceWith(button.cloneNode(true));
    });

    // Agregar nuevos event listeners
    document.querySelectorAll('.contact-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('h5').textContent;
            const productPrice = productCard.querySelector('.new-price').textContent;
            
            // Número de WhatsApp (reemplazar con el número real)
            const phoneNumber = '1234567890';
            const message = `Hola! Estoy interesado en: ${productName} - Precio: ${productPrice}`;
            const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
            
            window.open(whatsappURL, '_blank');
        });
    });
}

// ==========================================
// USER SESSION FUNCTIONS
// ==========================================

function checkUserSession() {
    const userDataLocal = localStorage.getItem('userData');
    const userDataSession = sessionStorage.getItem('userData');
    const userData = userDataLocal || userDataSession;

    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');

    if (userData) {
        try {
            const user = JSON.parse(userData);

            // Sesión permanente - no expira hasta cerrar sesión manualmente
            // Usuario tiene sesión activa
            if (authButtons) authButtons.classList.add('d-none');
            if (userMenu) userMenu.classList.remove('d-none');

            // Mostrar nombre del usuario
            const userName = document.getElementById('userName');
            if (userName) {
                const fullName = user.nombre && user.apellido 
                    ? `${user.nombre} ${user.apellido}` 
                    : user.email.split('@')[0];
                userName.textContent = fullName;
            }

            // Mostrar/Ocultar link de admin
            const adminLink = document.getElementById('adminLink');
            if (adminLink) {
                if (user.isAdmin) {
                    adminLink.style.display = 'block';
                } else {
                    adminLink.style.display = 'none';
                }
            }

            // Event listener para "Mi Cuenta"
            const myAccountBtn = document.getElementById('myAccountBtn');
            if (myAccountBtn) {
                myAccountBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    showAccountModal(user);
                });
            }

            // Event listener para "Cerrar Sesión"
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
                        logout();
                    }
                });
            }

        } catch (e) {
            console.error('Error al leer datos de sesión:', e);
            logout();
        }
    } else {
        // No hay sesión
        if (authButtons) authButtons.classList.remove('d-none');
        if (userMenu) userMenu.classList.add('d-none');
    }
}

function logout() {
    // Limpiar datos de sesión
    localStorage.removeItem('userData');
    sessionStorage.removeItem('userData');
    
    // Recargar página para actualizar el navbar
    window.location.reload();
}

function showAccountModal(user) {
    // Crear modal dinámico con información del usuario
    const modalHTML = `
        <div class="modal fade" id="accountModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title">
                            <i class="bi bi-person-badge"></i> Mi Cuenta
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="text-center mb-4">
                            <i class="bi bi-person-circle" style="font-size: 5rem; color: #007bff;"></i>
                        </div>
                        <div class="mb-3">
                            <label class="form-label fw-bold"><i class="bi bi-envelope"></i> Email:</label>
                            <p class="form-control-plaintext">${user.email || 'No disponible'}</p>
                        </div>
                        <div class="row mb-3">
                            <div class="col-md-6">
                                <label class="form-label fw-bold"><i class="bi bi-person"></i> Nombre:</label>
                                <p class="form-control-plaintext">${user.nombre || 'No disponible'}</p>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label fw-bold"><i class="bi bi-person"></i> Apellido:</label>
                                <p class="form-control-plaintext">${user.apellido || 'No disponible'}</p>
                            </div>
                        </div>
                        <div class="mb-3">
                            <label class="form-label fw-bold"><i class="bi bi-telephone"></i> Teléfono:</label>
                            <p class="form-control-plaintext">${user.telefono || 'No disponible'}</p>
                        </div>
                        <div class="mb-3">
                            <label class="form-label fw-bold"><i class="bi bi-shield-check"></i> Tipo de cuenta:</label>
                            <p class="form-control-plaintext">
                                ${user.isAdmin 
                                    ? '<span class="badge bg-danger">Administrador</span>' 
                                    : '<span class="badge bg-primary">Usuario</span>'}
                            </p>
                        </div>
                        ${user.timestamp ? `
                        <div class="alert alert-info">
                            <small><i class="bi bi-clock"></i> Sesión iniciada: ${new Date(user.timestamp).toLocaleString('es-AR')}</small>
                        </div>
                        ` : ''}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Remover modal anterior si existe
    const existingModal = document.getElementById('accountModal');
    if (existingModal) {
        existingModal.remove();
    }

    // Agregar modal al body
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Mostrar modal
    const modal = new bootstrap.Modal(document.getElementById('accountModal'));
    modal.show();

    // Limpiar modal al cerrar
    document.getElementById('accountModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

// ==========================================
// ANIMATIONS CSS (Add to style dynamically)
// ==========================================
const style = document.createElement('style');
style.textContent = `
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

    .notification-toast {
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        border-radius: 10px;
    }
`;
document.head.appendChild(style);
