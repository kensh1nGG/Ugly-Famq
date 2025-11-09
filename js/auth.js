// Система аутентификации Ugly Family
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.users = JSON.parse(localStorage.getItem('ugly_family_users')) || [];
        this.posts = JSON.parse(localStorage.getItem('ugly_family_posts')) || [];
        this.messages = JSON.parse(localStorage.getItem('ugly_family_messages')) || [];
        this.init();
    }

    init() {
        this.checkAuthStatus();
        this.loadNews();
        this.updateUI();
        
        // Инициализация дефолтных данных при первом запуске
        if (this.users.length === 0) {
            this.createDefaultUsers();
        }
        if (this.posts.length === 0) {
            this.createDefaultPosts();
        }
    }

    createDefaultUsers() {
        // Базовый набор пользователей (лидер и пример участника)
        const defaultUsers = [
            {
                id: 1,
                username: 'tony_ugly',
                email: 'tony@ugly-family.ru',
                password: 'admin123',
                role: 'admin',
                gameNickname: 'Tony_Ugly',
                registrationDate: new Date().toISOString()
            },
            {
                id: 2,
                username: 'vincent',
                email: 'vincent@ugly-family.ru',
                password: 'user123',
                role: 'user',
                gameNickname: 'Vincent_Ugly',
                registrationDate: new Date().toISOString()
            }
        ];
        this.users = defaultUsers;
        this.saveUsers();
    }

    createDefaultPosts() {
        // Базовые новости для заполнения главной и страницы новостей
        const defaultPosts = [
            {
                id: 1,
                title: 'Добро пожаловать в Ugly Family!',
                content: 'Мы рады приветствовать новых и старых членов нашей семьи! Ugly Family продолжает укреплять свои позиции в Лос-Сантосе. На этой неделе мы открыли новый ночной клуб "Ugly Club" на Веспуччи-бульвар!',
                category: 'news',
                image: '',
                author: 'tony_ugly',
                authorNickname: 'Tony_Ugly',
                date: new Date().toISOString(),
                likes: 15,
                views: 120
            },
            {
                id: 2,
                title: 'Ивент: Гонки за территорию',
                content: 'В эту субботу состоятся уличные гонки за контроль над новым районом. Участие могут принять все члены семьи с автомобилями не ниже спортивного класса. Призы: $50,000 и право управления новым бизнесом.',
                category: 'events',
                image: '',
                author: 'tony_ugly',
                authorNickname: 'Tony_Ugly',
                date: new Date(Date.now() - 86400000).toISOString(),
                likes: 8,
                views: 85
            }
        ];
        this.posts = defaultPosts;
        this.savePosts();
    }

    checkAuthStatus() {
        const savedUser = localStorage.getItem('ugly_family_current_user');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
        }
    }

    saveUsers() {
        // Сохранение пользователей в localStorage
        localStorage.setItem('ugly_family_users', JSON.stringify(this.users));
    }

    savePosts() {
        // Сохранение новостей в localStorage
        localStorage.setItem('ugly_family_posts', JSON.stringify(this.posts));
    }

    saveMessages() {
        // Сохранение сообщений в localStorage
        localStorage.setItem('ugly_family_messages', JSON.stringify(this.messages));
    }

    register(username, email, password) {
        // Регистрация нового пользователя
        const existingUser = this.users.find(user => 
            user.username === username || user.email === email
        );
        
        if (existingUser) {
            this.showNotification('Пользователь с таким именем или email уже существует', 'error');
            return false;
        }

        const newUser = {
            id: Date.now(),
            username,
            email,
            password,
            role: 'user',
            gameNickname: username + '_Ugly',
            registrationDate: new Date().toISOString()
        };

        this.users.push(newUser);
        this.saveUsers();
        this.showNotification('Регистрация прошла успешно! Добро пожаловать в семью Ugly!', 'success');
        return true;
    }

    login(username, password) {
        // Вход пользователя
        const user = this.users.find(u => 
            u.username === username && u.password === password
        );

        if (user) {
            this.currentUser = user;
            localStorage.setItem('ugly_family_current_user', JSON.stringify(user));
            this.showNotification(`Добро пожаловать в семью, ${user.gameNickname}!`, 'success');
            this.updateUI();
            return true;
        } else {
            this.showNotification('Неверное имя пользователя или пароль', 'error');
            return false;
        }
    }

    logout() {
        // Выход пользователя
        this.showNotification(`До свидания, ${this.currentUser.gameNickname}! Возвращайся в семью скорее!`, 'info');
        this.currentUser = null;
        localStorage.removeItem('ugly_family_current_user');
        this.updateUI();
    }

    addMessage(name, email, subject, message) {
        // Добавление сообщения из формы обратной связи
        const newMessage = {
            id: Date.now(),
            name,
            email,
            subject,
            message,
            date: new Date().toISOString(),
            read: false
        };

        this.messages.unshift(newMessage);
        this.saveMessages();
        this.showNotification('Ваше сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.', 'success');
        return true;
    }

    getMessages() {
        // Получение всех сообщений (для админов)
        return this.messages;
    }

    markMessageAsRead(messageId) {
        // Отметить сообщение как прочитанное
        const message = this.messages.find(m => m.id === messageId);
        if (message) {
            message.read = true;
            this.saveMessages();
        }
    }

    deleteMessage(messageId) {
        // Удаление сообщения (только админ)
        if (!this.currentUser || this.currentUser.role !== 'admin') {
            this.showNotification('Только лидеры семьи могут удалять сообщения!', 'error');
            return;
        }

        if (confirm('Вы уверены, что хотите удалить это сообщение?')) {
            this.messages = this.messages.filter(m => m.id !== messageId);
            this.saveMessages();
            this.loadMessages();
            this.showNotification('Сообщение удалено!', 'success');
        }
    }

    loadMessages() {
        // Загрузка сообщений в админ-панель
        const messagesList = document.getElementById('messagesList');
        if (!messagesList || !this.currentUser || this.currentUser.role !== 'admin') return;

        if (this.messages.length === 0) {
            messagesList.innerHTML = `
                <div class="text-center py-4 text-muted">
                    <i class="bi bi-envelope fs-1 mb-3"></i>
                    <p>Нет сообщений</p>
                </div>
            `;
            return;
        }

        messagesList.innerHTML = this.messages.map(msg => `
            <div class="card mb-3 ${msg.read ? '' : 'border-danger'}">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <div class="d-flex align-items-center gap-2 mb-2">
                                <h6 class="card-title mb-0">${msg.subject}</h6>
                                ${!msg.read ? '<span class="badge bg-danger">Новое</span>' : ''}
                            </div>
                            <p class="card-text text-muted small mb-2">
                                <i class="bi bi-person me-1"></i><strong>${msg.name}</strong> 
                                <i class="bi bi-envelope me-1 ms-2"></i>${msg.email}
                            </p>
                            <p class="card-text">${msg.message}</p>
                            <small class="text-muted">
                                <i class="bi bi-calendar me-1"></i>${new Date(msg.date).toLocaleString('ru-RU')}
                            </small>
                        </div>
                        <div class="d-flex gap-2">
                            ${!msg.read ? `
                                <button class="btn btn-sm btn-outline-primary" onclick="auth.markMessageAsRead(${msg.id})">
                                    <i class="bi bi-check"></i>Прочитано
                                </button>
                            ` : ''}
                            <button class="btn btn-sm btn-outline-danger" onclick="auth.deleteMessage(${msg.id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    addPost(title, content, category, image = '') {
        // Создание новости (доступно только админам)
        if (!this.currentUser) {
            this.showNotification('Для создания новости необходимо авторизоваться', 'error');
            return false;
        }

        if (this.currentUser.role !== 'admin') {
            this.showNotification('Только лидеры семьи могут публиковать новости', 'error');
            return false;
        }

        const newPost = {
            id: Date.now(),
            title,
            content,
            category,
            image,
            author: this.currentUser.username,
            authorNickname: this.currentUser.gameNickname,
            date: new Date().toISOString(),
            likes: 0,
            views: 0
        };

        this.posts.unshift(newPost);
        this.savePosts();
        this.loadNews();
        this.loadAdminPosts();

        this.showNotification('Новость успешно опубликована!', 'success');
        return true;
    }

    deletePost(postId) {
        // Удаление новости (автор или админ)
        if (!this.currentUser) return;

        const post = this.posts.find(p => p.id === postId);
        if (!post) return;

        if (post.author !== this.currentUser.username && this.currentUser.role !== 'admin') {
            this.showNotification('Вы можете удалять только свои новости!', 'error');
            return;
        }

        if (confirm('Вы уверены, что хотите удалить эту новость?')) {
            this.posts = this.posts.filter(p => p.id !== postId);
            this.savePosts();
            this.loadNews();
            this.loadAdminPosts();
            this.showNotification('Новость удалена!', 'success');
        }
    }

    loadNews(limit = 6) {
        // Загрузка последних новостей для главной страницы
        const newsGrid = document.getElementById('newsGrid');
        if (!newsGrid) return;

        const postsToShow = this.posts.slice(0, limit);
        
        if (postsToShow.length === 0) {
            newsGrid.innerHTML = `
                <div class="col-12">
                    <div class="card text-center py-5">
                        <div class="card-body">
                            <i class="bi bi-newspaper text-muted fs-1 mb-3"></i>
                            <h5 class="text-muted">Пока нет новостей</h5>
                            <p class="text-muted">Скоро здесь появятся свежие новости семьи!</p>
                        </div>
                    </div>
                </div>
            `;
            return;
        }

        newsGrid.innerHTML = postsToShow.map(post => `
            <div class="col-md-6 col-lg-4">
                <div class="card news-card h-100 border-0 shadow-sm">
                    ${post.image ? `<img src="${post.image}" class="card-img-top" alt="${post.title}">` : ''}
                    <div class="card-body">
                        <span class="badge bg-danger mb-2">${this.getCategoryLabel(post.category)}</span>
                        <h5 class="card-title">${post.title}</h5>
                        <p class="card-text text-muted">${post.content.substring(0, 100)}${post.content.length > 100 ? '...' : ''}</p>
                        <div class="d-flex justify-content-between align-items-center text-muted small">
                            <span><i class="bi bi-person me-1"></i>${post.authorNickname}</span>
                            <span><i class="bi bi-calendar me-1"></i>${new Date(post.date).toLocaleDateString('ru-RU')}</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    loadAllNews() {
        // Полная загрузка списка новостей (страница news.html)
        const newsGrid = document.getElementById('newsGrid');
        if (!newsGrid) return;

        if (this.posts.length === 0) {
            newsGrid.innerHTML = `
                <div class="col-12">
                    <div class="card text-center py-5">
                        <div class="card-body">
                            <i class="bi bi-newspaper text-muted fs-1 mb-3"></i>
                            <h5 class="text-muted">Пока нет новостей</h5>
                            <p class="text-muted">Здесь будут отображаться все новости нашей семьи</p>
                        </div>
                    </div>
                </div>
            `;
            return;
        }

        newsGrid.innerHTML = this.posts.map(post => `
            <div class="col-md-6 col-lg-4">
                <div class="card news-card h-100 border-0 shadow-sm">
                    ${post.image ? `<img src="${post.image}" class="card-img-top" alt="${post.title}">` : ''}
                    <div class="card-body">
                        <span class="badge bg-danger mb-2">${this.getCategoryLabel(post.category)}</span>
                        <h5 class="card-title">${post.title}</h5>
                        <p class="card-text text-muted">${post.content}</p>
                        <div class="d-flex justify-content-between align-items-center text-muted small">
                            <span><i class="bi bi-person me-1"></i>${post.authorNickname}</span>
                            <span><i class="bi bi-calendar me-1"></i>${new Date(post.date).toLocaleDateString('ru-RU')}</span>
                        </div>
                        ${this.currentUser && (this.currentUser.username === post.author || this.currentUser.role === 'admin') ? 
                            `<button class="btn btn-sm btn-outline-danger mt-3" onclick="auth.deletePost(${post.id})">
                                <i class="bi bi-trash me-1"></i>Удалить
                            </button>` : ''}
                    </div>
                </div>
            </div>
        `).join('');
    }

    loadAdminPosts() {
        // Список новостей текущего админа в админ-панели
        const adminPostsList = document.getElementById('adminPostsList');
        if (!adminPostsList || !this.currentUser || this.currentUser.role !== 'admin') return;

        const adminPosts = this.posts.filter(post => post.author === this.currentUser.username);
        
        if (adminPosts.length === 0) {
            adminPostsList.innerHTML = `
                <div class="text-center py-4 text-muted">
                    <i class="bi bi-newspaper fs-1 mb-3"></i>
                    <p>У вас пока нет новостей</p>
                </div>
            `;
            return;
        }

        adminPostsList.innerHTML = adminPosts.map(post => `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="card-title mb-1">${post.title}</h6>
                            <p class="card-text text-muted small mb-2">${post.content.substring(0, 100)}...</p>
                            <div class="d-flex gap-3 text-muted small">
                                <span><i class="bi bi-calendar me-1"></i>${new Date(post.date).toLocaleDateString('ru-RU')}</span>
                                <span><i class="bi bi-heart me-1"></i>${post.likes} лайков</span>
                            </div>
                        </div>
                        <button class="btn btn-sm btn-outline-danger" onclick="auth.deletePost(${post.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    loadUsers() {
        // Загрузка списка пользователей в админ-панель
        const usersList = document.getElementById('usersList');
        if (!usersList) return;

        if (this.users.length === 0) {
            usersList.innerHTML = '<div class="text-center text-muted py-4">Нет членов семьи</div>';
            return;
        }

        usersList.innerHTML = this.users.map(user => `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h6 class="card-title mb-1">${user.gameNickname}</h6>
                            <p class="card-text text-muted small mb-0">${user.email} • В семье с: ${new Date(user.registrationDate).toLocaleDateString('ru-RU')}</p>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <span class="badge ${user.role === 'admin' ? 'bg-danger' : 'bg-secondary'}">
                                ${user.role === 'admin' ? '👑 Лидер' : '👤 Член'}
                            </span>
                            ${user.role !== 'admin' ? `
                                <button class="btn btn-sm btn-outline-danger" onclick="auth.deleteUser(${user.id})">
                                    <i class="bi bi-person-x"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    deleteUser(userId) {
        // Исключение пользователя (только админ)
        if (!this.currentUser || this.currentUser.role !== 'admin') {
            this.showNotification('Только лидеры семьи могут исключать членов!', 'error');
            return;
        }

        const user = this.users.find(u => u.id === userId);
        if (!user) return;

        if (user.role === 'admin') {
            this.showNotification('Нельзя исключить лидера семьи!', 'error');
            return;
        }

        if (confirm(`Вы уверены, что хотите исключить ${user.gameNickname} из семьи?`)) {
            this.users = this.users.filter(u => u.id !== userId);
            this.posts = this.posts.filter(post => post.author !== user.username);
            this.saveUsers();
            this.savePosts();
            this.loadUsers();
            this.loadNews();
            this.showNotification(`${user.gameNickname} исключен из семьи!`, 'success');
        }
    }

    updateStats() {
        // Обновление статистики в админ-панели
        const stats = {
            users: document.getElementById('statsUsers'),
            posts: document.getElementById('statsPosts'),
            admins: document.getElementById('statsAdmins'),
            likes: document.getElementById('statsLikes')
        };

        if (stats.users) stats.users.textContent = this.users.length;
        if (stats.posts) stats.posts.textContent = this.posts.length;
        if (stats.admins) stats.admins.textContent = this.users.filter(u => u.role === 'admin').length;
        if (stats.likes) {
            const totalLikes = this.posts.reduce((sum, post) => sum + post.likes, 0);
            stats.likes.textContent = totalLikes;
        }
    }

    updateUI() {
        // Обновление видимых элементов интерфейса в зависимости от авторизации
        const authButtons = document.getElementById('authButtons');
        const userDashboard = document.getElementById('userDashboard');
        const adminPanel = document.getElementById('adminPanel');

        if (this.currentUser) {
            // Update auth buttons
            if (authButtons) {
                authButtons.innerHTML = `
                    <div class="dropdown">
                        <button class="btn btn-outline-light dropdown-toggle" data-bs-toggle="dropdown">
                            <i class="bi bi-person-circle me-1"></i>${this.currentUser.gameNickname}
                        </button>
                        <ul class="dropdown-menu">
                            <li><span class="dropdown-item-text small">Роль: ${this.currentUser.role === 'admin' ? '👑 Лидер' : '👤 Член'}</span></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><button class="dropdown-item" onclick="auth.logout()"><i class="bi bi-box-arrow-right me-2"></i>Выйти</button></li>
                        </ul>
                    </div>
                `;
            }

            // Update user dashboard
            if (userDashboard) {
                document.getElementById('userNickname').textContent = this.currentUser.gameNickname;
                document.getElementById('userRole').textContent = this.currentUser.role === 'admin' ? '👑 Лидер семьи' : '👤 Член семьи';
                document.getElementById('userEmail').textContent = this.currentUser.email;
                document.getElementById('userSince').textContent = new Date(this.currentUser.registrationDate).toLocaleDateString('ru-RU');
                userDashboard.classList.remove('d-none');
            }

            // Show admin panel for admins
            if (adminPanel) {
                if (this.currentUser.role === 'admin') {
                    adminPanel.classList.remove('d-none');
                    this.loadAdminPosts();
                    this.loadUsers();
                    this.loadMessages();
                    this.updateStats();
                } else {
                    adminPanel.classList.add('d-none');
                }
            }
        } else {
            // Reset to default state
            if (authButtons) {
                authButtons.innerHTML = `
                    <button class="btn btn-danger" onclick="showAuthModal()">
                        <i class="bi bi-person me-1"></i>Войти
                    </button>
                `;
            }
            if (userDashboard) userDashboard.classList.add('d-none');
            if (adminPanel) adminPanel.classList.add('d-none');
        }

        this.loadNews();
    }

    getCategoryLabel(category) {
        // Человекочитаемые названия категорий новостей
        const labels = {
            'news': '📰 Новости',
            'events': '🎉 Ивенты',
            'updates': '🔄 Обновления',
            'announcements': '📢 Объявления',
            'guides': '📚 Гайды'
        };
        return labels[category] || '📄 Новость';
    }

    showNotification(message, type = 'info') {
        // Показ уведомления (очистка предыдущих, автозакрытие)
        const existingNotifications = document.querySelectorAll('.alert');
        existingNotifications.forEach(alert => alert.remove());

        const alertClass = {
            'success': 'alert-success',
            'error': 'alert-danger',
            'info': 'alert-info',
            'warning': 'alert-warning'
        }[type] || 'alert-info';

        const notification = document.createElement('div');
        notification.className = `alert ${alertClass} alert-dismissible fade show notification`;
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.body.appendChild(notification);

        // Автозакрытие через 5 секунд
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}

// Глобальный экземпляр системы аутентификации
let auth = new AuthSystem();