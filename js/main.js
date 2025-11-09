// Основной скрипт проекта Ugly Family

// Применяем тему сразу при загрузке скрипта (до загрузки DOM) для предотвращения мерцания
(function() {
    const savedTheme = localStorage.getItem('ugly_family_theme') || 'light';
    if (document.documentElement) {
        document.documentElement.setAttribute('data-bs-theme', savedTheme);
    }
})();

// Инициализация приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Инициализация темы оформления
    initializeTheme();
    
    // Инициализация форм авторизации и регистрации
    initializeAuthForms();
    
    // Инициализация формы создания новости на главной странице
    initializePostForms();
    
    // Инициализация формы обратной связи на странице контактов
    initializeContactForm();
    
    // Логирование успешной инициализации (для отладки)
    console.log('Ugly Family: инициализация завершена');
}

function initializeTheme() {
    // Загружаем сохранённую тему из localStorage или используем светлую по умолчанию
    const savedTheme = localStorage.getItem('ugly_family_theme') || 'light';
    
    // Устанавливаем тему на документе (если ещё не установлена)
    if (!document.documentElement.getAttribute('data-bs-theme')) {
        document.documentElement.setAttribute('data-bs-theme', savedTheme);
    }
    
    // Обновляем иконки всех переключателей темы при загрузке страницы
    updateThemeIcons(savedTheme);
}

function toggleTheme() {
    // Переключение темы оформления (светлая/тёмная) с плавной анимацией
    const currentTheme = document.documentElement.getAttribute('data-bs-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    // Устанавливаем новую тему сразу (CSS переходы сделают анимацию плавной)
    document.documentElement.setAttribute('data-bs-theme', newTheme);
    localStorage.setItem('ugly_family_theme', newTheme);
    
    // Обновляем иконки всех переключателей темы
    updateThemeIcons(newTheme);
    
    // Показываем уведомление об изменении темы (если система авторизации доступна)
    if (typeof auth !== 'undefined' && auth && auth.showNotification) {
        auth.showNotification(`Тема изменена на ${newTheme === 'light' ? 'светлую' : 'тёмную'}`, 'info');
    }
}

function updateThemeIcons(theme) {
    // Обновляем иконки всех переключателей темы на странице
    const themeButtons = document.querySelectorAll('.theme-toggle-btn, button[onclick="toggleTheme()"]');
    themeButtons.forEach(button => {
        const icon = button.querySelector('i');
        if (icon) {
            if (theme === 'dark') {
                // В тёмной теме показываем иконку солнца (для переключения на светлую)
                icon.className = 'bi bi-sun-fill';
                icon.setAttribute('aria-label', 'Переключить на светлую тему');
                button.setAttribute('aria-label', 'Переключить на светлую тему');
                button.setAttribute('title', 'Переключить на светлую тему');
            } else {
                // В светлой теме показываем иконку луны (для переключения на тёмную)
                icon.className = 'bi bi-moon-fill';
                icon.setAttribute('aria-label', 'Переключить на тёмную тему');
                button.setAttribute('aria-label', 'Переключить на тёмную тему');
                button.setAttribute('title', 'Переключить на тёмную тему');
            }
        }
    });
    
    // Обновляем переключатели типа toggle (если используются)
    const themeToggles = document.querySelectorAll('.theme-toggle');
    themeToggles.forEach(toggle => {
        toggle.setAttribute('aria-label', theme === 'dark' ? 'Переключить на светлую тему' : 'Переключить на тёмную тему');
        toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    });
}

function initializeContactForm() {
    // Инициализация формы обратной связи на странице контактов
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('contactName').value;
            const email = document.getElementById('contactEmail').value;
            const subject = document.getElementById('contactSubject').value;
            const message = document.getElementById('contactMessage').value;
            
            if (auth.addMessage(name, email, subject, message)) {
                contactForm.reset();
            }
        });
    }
}

// Переменная для хранения предыдущего активного элемента (для управления фокусом)
let previousActiveElement = null;
let escapeHandler = null;

function showAuthModal() {
    // Показ модального окна авторизации/регистрации
    const modalElement = document.getElementById('authModal');
    if (!modalElement) return;
    
    // Запоминаем активный элемент для возврата фокуса
    previousActiveElement = document.activeElement;
    
    // Создаём или получаем экземпляр модального окна
    let authModal = bootstrap.Modal.getInstance(modalElement);
    if (!authModal) {
        authModal = new bootstrap.Modal(modalElement);
    }
    
    // После показа модального окна настраиваем доступность
    modalElement.addEventListener('shown.bs.modal', function() {
        // Скрываем основной контент от скринридера
        const mainContent = document.getElementById('main-content');
        const nav = document.querySelector('nav');
        const footer = document.querySelector('footer');
        
        if (mainContent) mainContent.setAttribute('aria-hidden', 'true');
        if (nav) nav.setAttribute('aria-hidden', 'true');
        if (footer) footer.setAttribute('aria-hidden', 'true');
        
        // Фокусируемся на первом интерактивном элементе модального окна
        const firstInput = modalElement.querySelector('input, button, textarea, select');
        if (firstInput) {
            firstInput.focus();
        } else {
            modalElement.focus();
        }
        
        // Добавляем обработчик Escape
        escapeHandler = function(event) {
            if (event.key === 'Escape') {
                closeAuthModal();
            }
        };
        document.addEventListener('keydown', escapeHandler);
        
        // Настраиваем захват фокуса внутри модального окна
        setupModalFocusTrap(modalElement);
    }, { once: true });
    
    // При закрытии модального окна возвращаем доступность
    modalElement.addEventListener('hidden.bs.modal', function() {
        // Возвращаем видимость основному контенту
        const mainContent = document.getElementById('main-content');
        const nav = document.querySelector('nav');
        const footer = document.querySelector('footer');
        
        if (mainContent) mainContent.removeAttribute('aria-hidden');
        if (nav) nav.removeAttribute('aria-hidden');
        if (footer) footer.removeAttribute('aria-hidden');
        
        // Возвращаем фокус на предыдущий элемент
        if (previousActiveElement && previousActiveElement.focus) {
            previousActiveElement.focus();
        }
        
        // Убираем обработчик Escape
        if (escapeHandler) {
            document.removeEventListener('keydown', escapeHandler);
            escapeHandler = null;
        }
    }, { once: true });
    
    // Показываем модальное окно
    authModal.show();
}

function closeAuthModal() {
    // Закрытие модального окна авторизации/регистрации
    const modalElement = document.getElementById('authModal');
    if (!modalElement) return;
    
    const authModal = bootstrap.Modal.getInstance(modalElement);
    if (authModal) {
        authModal.hide();
    }
}

function setupModalFocusTrap(modalElement) {
    // Захват фокуса внутри модального окна (Lighthouse требование)
    modalElement.addEventListener('keydown', function(event) {
        if (event.key === 'Tab') {
            const focusableElements = modalElement.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            
            if (focusableElements.length === 0) return;
            
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            
            // Зацикливаем фокус внутри модального окна
            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        }
    });
}

function initializeAuthForms() {
    // Обработка формы входа
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('loginUsername').value;
            const password = document.getElementById('loginPassword').value;
            
            if (auth.login(username, password)) {
                const authModal = bootstrap.Modal.getInstance(document.getElementById('authModal'));
                authModal.hide();
                loginForm.reset();
            }
        });
    }
    
    // Обработка формы регистрации
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('regUsername').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            
            if (auth.register(username, email, password)) {
                // Переключение на вкладку входа после успешной регистрации
                const loginTab = document.querySelector('[data-bs-target="#loginTab"]');
                if (loginTab) {
                    loginTab.click();
                }
                registerForm.reset();
            }
        });
    }
}

function initializePostForms() {
    const createPostForm = document.getElementById('createPostForm');
    if (createPostForm) {
        createPostForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const title = document.getElementById('postTitle').value;
            const content = document.getElementById('postContent').value;
            const category = document.getElementById('postCategory').value;
            
            if (auth.addPost(title, content, category)) {
                createPostForm.reset();
            }
        });
    }
}

function logout() {
    // Выход пользователя по кнопке в ЛК/меню
    auth.logout();
}

// Глобальные функции для использования в HTML-атрибутах onclick
window.toggleTheme = toggleTheme;
window.showAuthModal = showAuthModal;
window.logout = logout;

// Экспорт глобального объекта аутентификации в window (если он доступен)
if (typeof auth !== 'undefined') {
    window.auth = auth;
}