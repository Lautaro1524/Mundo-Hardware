// ==========================================
// MUNDO HARDWARE - AUTENTICACIÓN JS
// Login, Registro y Recuperación
// ==========================================

document.addEventListener('DOMContentLoaded', function() {

    // ==========================================
    // PASSWORD TOGGLE
    // ==========================================
    function setupPasswordToggle(buttonId, inputId) {
        const toggleButton = document.getElementById(buttonId);
        const passwordInput = document.getElementById(inputId);

        if (toggleButton && passwordInput) {
            toggleButton.addEventListener('click', function() {
                const type = passwordInput.type === 'password' ? 'text' : 'password';
                passwordInput.type = type;
                
                const icon = this.querySelector('i');
                if (type === 'text') {
                    icon.classList.remove('bi-eye-fill');
                    icon.classList.add('bi-eye-slash-fill');
                } else {
                    icon.classList.remove('bi-eye-slash-fill');
                    icon.classList.add('bi-eye-fill');
                }
            });
        }
    }

    // Configurar toggles para diferentes páginas
    setupPasswordToggle('togglePassword', 'password');
    setupPasswordToggle('toggleConfirmPassword', 'confirmPassword');
    setupPasswordToggle('toggleNewPassword', 'newPassword');
    setupPasswordToggle('toggleConfirmNewPassword', 'confirmNewPassword');

    // ==========================================
    // PASSWORD STRENGTH CHECKER
    // ==========================================
    function checkPasswordStrength(password) {
        let strength = 0;
        const strengthBar = document.getElementById('passwordStrength');
        const strengthText = document.getElementById('passwordStrengthText');

        if (!strengthBar) return;

        // Criterios de fuerza
        if (password.length >= 8) strength += 25;
        if (password.length >= 12) strength += 25;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 20;
        if (/\d/.test(password)) strength += 15;
        if (/[^a-zA-Z0-9]/.test(password)) strength += 15;

        // Actualizar barra
        strengthBar.style.width = strength + '%';
        strengthBar.className = 'progress-bar';

        if (strength < 40) {
            strengthBar.classList.add('weak', 'bg-danger');
            strengthText.textContent = 'Débil';
            strengthText.style.color = '#dc3545';
        } else if (strength < 70) {
            strengthBar.classList.add('medium', 'bg-warning');
            strengthText.textContent = 'Media';
            strengthText.style.color = '#ffc107';
        } else {
            strengthBar.classList.add('strong', 'bg-success');
            strengthText.textContent = 'Fuerte';
            strengthText.style.color = '#28a745';
        }
    }

    // Escuchar cambios en password
    const passwordInputs = ['password', 'newPassword'];
    passwordInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', function() {
                checkPasswordStrength(this.value);
            });
        }
    });

    // ==========================================
    // LOGIN FORM
    // ==========================================
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Validar formulario
            if (!this.checkValidity()) {
                e.stopPropagation();
                this.classList.add('was-validated');
                return;
            }

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('rememberMe').checked;

            // Simular login (en producción, esto haría una llamada al backend)
            simulateLogin(email, password, rememberMe);
        });
    }

    function simulateLogin(email, password, rememberMe) {
        // Credenciales de administrador
        const ADMIN_EMAIL = 'lautaro1524arias@gmail.com';
        const ADMIN_PASSWORD = 'Lautaro1524';
        
        // Mostrar loading
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Ingresando...';
        submitBtn.disabled = true;

        // Simular delay de red
        setTimeout(() => {
            // Verificar si es administrador
            const isAdmin = (email === ADMIN_EMAIL && password === ADMIN_PASSWORD);
            
            // Verificar credenciales (aquí puedes agregar más usuarios)
            const userInfo = isAdmin ? { isAdmin: true, email: email } : checkUserCredentials(email, password);
            
            if (!userInfo) {
                // Credenciales incorrectas
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                showAlert('danger', 'Correo o contraseña incorrectos. Por favor, intenta nuevamente.');
                return;
            }

            // Guardar sesión
            const userData = {
                email: email,
                nombre: userInfo.nombre || (isAdmin ? 'Admin' : ''),
                apellido: userInfo.apellido || (isAdmin ? 'Mundo Hardware' : ''),
                telefono: userInfo.telefono || '',
                loggedIn: true,
                isAdmin: userInfo.isAdmin || false,
                timestamp: new Date().getTime()
            };

            if (rememberMe) {
                localStorage.setItem('userData', JSON.stringify(userData));
            } else {
                sessionStorage.setItem('userData', JSON.stringify(userData));
            }

            // Mostrar éxito
            showAlert('success', '¡Inicio de sesión exitoso! Redirigiendo...');

            // Redirigir después de 1 segundo
            setTimeout(() => {
                if (isAdmin) {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = '../index.html';
                }
            }, 1000);
        }, 1500);
    }
    
    // Función para verificar otros usuarios (usuarios normales registrados)
    function checkUserCredentials(email, password) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email);
        
        if (user) {
            // Decodificar contraseña (simple base64 - NO SEGURO en producción)
            const decodedPassword = atob(user.password);
            if (decodedPassword === password) {
                return {
                    email: user.email,
                    nombre: user.nombre,
                    apellido: user.apellido,
                    telefono: user.telefono,
                    isAdmin: false
                };
            }
        }
        
        return null;
    }

    // ==========================================
    // REGISTER FORM
    // ==========================================
    const registerForm = document.getElementById('registerForm');
    
    if (registerForm) {
        // Validar contraseñas coincidan
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirmPassword');

        if (confirmPassword) {
            confirmPassword.addEventListener('input', function() {
                if (password.value !== confirmPassword.value) {
                    confirmPassword.setCustomValidity('Las contraseñas no coinciden');
                } else {
                    confirmPassword.setCustomValidity('');
                }
            });
        }

        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Validar formulario
            if (!this.checkValidity()) {
                e.stopPropagation();
                this.classList.add('was-validated');
                return;
            }

            const formData = {
                nombre: document.getElementById('nombre').value,
                apellido: document.getElementById('apellido').value,
                email: document.getElementById('email').value,
                telefono: document.getElementById('telefono').value,
                password: document.getElementById('password').value
            };

            // Simular registro
            simulateRegister(formData);
        });
    }

    function simulateRegister(formData) {
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Creando cuenta...';
        submitBtn.disabled = true;

        setTimeout(() => {
            // Guardar usuario (simulado)
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            users.push({
                ...formData,
                password: btoa(formData.password), // Codificar (NO ES SEGURO EN PRODUCCIÓN)
                id: Date.now()
            });
            localStorage.setItem('users', JSON.stringify(users));

            showAlert('success', '¡Cuenta creada exitosamente! Redirigiendo al login...');

            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        }, 1500);
    }

    // ==========================================
    // RECOVER PASSWORD - STEP 1
    // ==========================================
    const recoverForm = document.getElementById('recoverForm');
    
    if (recoverForm) {
        recoverForm.addEventListener('submit', function(e) {
            e.preventDefault();

            if (!this.checkValidity()) {
                e.stopPropagation();
                this.classList.add('was-validated');
                return;
            }

            const email = document.getElementById('email').value;
            sendVerificationCode(email);
        });
    }

    function sendVerificationCode(email) {
        const submitBtn = recoverForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Enviando...';
        submitBtn.disabled = true;

        setTimeout(() => {
            // Generar código de 6 dígitos
            const verificationCode = Math.floor(100000 + Math.random() * 900000);
            sessionStorage.setItem('verificationCode', verificationCode);
            sessionStorage.setItem('recoveryEmail', email);

            console.log('Código de verificación:', verificationCode); // Solo para demo

            // Mostrar paso 2
            document.getElementById('recoverForm').classList.add('d-none');
            document.getElementById('verifyForm').classList.remove('d-none');
        }, 1500);
    }

    // ==========================================
    // RECOVER PASSWORD - STEP 2
    // ==========================================
    const verifyForm = document.getElementById('verifyForm');
    
    if (verifyForm) {
        const codeInput = document.getElementById('verificationCode');
        
        // Solo permitir números
        if (codeInput) {
            codeInput.addEventListener('input', function() {
                this.value = this.value.replace(/[^0-9]/g, '');
            });
        }

        verifyForm.addEventListener('submit', function(e) {
            e.preventDefault();

            if (!this.checkValidity()) {
                e.stopPropagation();
                this.classList.add('was-validated');
                return;
            }

            const enteredCode = document.getElementById('verificationCode').value;
            const savedCode = sessionStorage.getItem('verificationCode');

            if (enteredCode === savedCode) {
                // Mostrar paso 3
                verifyForm.classList.add('d-none');
                document.getElementById('resetForm').classList.remove('d-none');
            } else {
                showAlert('danger', 'Código incorrecto. Por favor, intenta nuevamente.');
                codeInput.value = '';
                codeInput.focus();
            }
        });

        // Reenviar código
        const resendLink = document.getElementById('resendCode');
        if (resendLink) {
            resendLink.addEventListener('click', function(e) {
                e.preventDefault();
                const email = sessionStorage.getItem('recoveryEmail');
                sendVerificationCode(email);
                showAlert('info', 'Código reenviado exitosamente.');
            });
        }
    }

    // ==========================================
    // RECOVER PASSWORD - STEP 3
    // ==========================================
    const resetForm = document.getElementById('resetForm');
    
    if (resetForm) {
        const newPassword = document.getElementById('newPassword');
        const confirmNewPassword = document.getElementById('confirmNewPassword');

        if (confirmNewPassword) {
            confirmNewPassword.addEventListener('input', function() {
                if (newPassword.value !== confirmNewPassword.value) {
                    confirmNewPassword.setCustomValidity('Las contraseñas no coinciden');
                } else {
                    confirmNewPassword.setCustomValidity('');
                }
            });
        }

        resetForm.addEventListener('submit', function(e) {
            e.preventDefault();

            if (!this.checkValidity()) {
                e.stopPropagation();
                this.classList.add('was-validated');
                return;
            }

            const submitBtn = this.querySelector('button[type="submit"]');
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Actualizando...';
            submitBtn.disabled = true;

            setTimeout(() => {
                // Limpiar datos de recuperación
                sessionStorage.removeItem('verificationCode');
                sessionStorage.removeItem('recoveryEmail');

                // Mostrar mensaje de éxito
                resetForm.classList.add('d-none');
                document.getElementById('successMessage').classList.remove('d-none');
            }, 1500);
        });
    }

    // ==========================================
    // ALERT HELPER
    // ==========================================
    function showAlert(type, message) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.setAttribute('role', 'alert');
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        const container = document.querySelector('.auth-card');
        if (container) {
            container.insertBefore(alertDiv, container.firstChild);

            setTimeout(() => {
                alertDiv.remove();
            }, 5000);
        }
    }

    // ==========================================
    // EMAIL VALIDATION
    // ==========================================
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // Validar emails en tiempo real
    document.querySelectorAll('input[type="email"]').forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                this.setCustomValidity('Por favor ingresa un correo válido');
                this.classList.add('is-invalid');
            } else {
                this.setCustomValidity('');
                this.classList.remove('is-invalid');
            }
        });
    });

    // ==========================================
    // PHONE VALIDATION
    // ==========================================
    const phoneInput = document.getElementById('telefono');
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            // Permitir solo números, espacios, + y -
            this.value = this.value.replace(/[^\d\s\+\-]/g, '');
        });
    }

});
