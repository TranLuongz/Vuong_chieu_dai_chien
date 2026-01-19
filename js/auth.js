// Authentication System - Hệ thống đăng nhập/đăng ký

class AuthSystem {
    constructor() {
        this.ACCOUNTS_KEY = 'lor_accounts'; // Key lưu danh sách tài khoản
        this.CURRENT_USER_KEY = 'lor_current_user'; // Key lưu user hiện tại
        this.REMEMBER_KEY = 'lor_remember'; // Key lưu remember login
        this.initDefaultAccounts();
    }

    // Khởi tạo tài khoản mặc định
    initDefaultAccounts() {
        if (!localStorage.getItem(this.ACCOUNTS_KEY)) {
            const defaultAccounts = [
                {
                    username: 'admin',
                    password: '123456',
                    createdAt: new Date().toISOString()
                },
                {
                    username: 'player1',
                    password: '123456',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem(this.ACCOUNTS_KEY, JSON.stringify(defaultAccounts));
        }
    }

    // Lấy tất cả tài khoản
    getAllAccounts() {
        const accountsJson = localStorage.getItem(this.ACCOUNTS_KEY);
        return accountsJson ? JSON.parse(accountsJson) : [];
    }

    // Lưu tài khoản
    saveAccounts(accounts) {
        localStorage.setItem(this.ACCOUNTS_KEY, JSON.stringify(accounts));
    }

    // Kiểm tra tài khoản có tồn tại không
    accountExists(username) {
        const accounts = this.getAllAccounts();
        return accounts.some(acc => acc.username.toLowerCase() === username.toLowerCase());
    }

    // Đăng ký tài khoản mới
    register(username, email, password) {
        // Validate username
        if (username.length < 4) {
            return { success: false, message: '❌ Tên nhân vật phải có ít nhất 4 ký tự!' };
        }
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return { success: false, message: '❌ Tên nhân vật chỉ chứa chữ, số và dấu gạch dưới!' };
        }

        // Validate email
        if (!email || email.trim() === '') {
            return { success: false, message: '❌ Email hoặc SĐT không được để trống!' };
        }

        // Validate password
        if (password.length < 6) {
            return { success: false, message: '❌ Mật khẩu phải có ít nhất 6 ký tự!' };
        }

        // Check if account exists
        if (this.accountExists(username)) {
            return { success: false, message: '❌ Tên nhân vật đã tồn tại!' };
        }

        // Create new account
        const accounts = this.getAllAccounts();
        const newAccount = {
            username: username,
            email: email,
            password: password,
            createdAt: new Date().toISOString(),
            stats: {
                gamesPlayed: 0,
                gamesWon: 0,
                gamesLost: 0
            }
        };
        accounts.push(newAccount);
        this.saveAccounts(accounts);

        return { success: true, message: '✅ Đăng ký thành công! Chuyển hướng đến trò chơi...' };
    }

    // Đăng nhập
    login(username, password, rememberMe = false) {
        const accounts = this.getAllAccounts();
        const account = accounts.find(
            acc => acc.username.toLowerCase() === username.toLowerCase() && 
                   acc.password === password
        );

        if (!account) {
            return { success: false, message: '❌ Sai tài khoản hoặc mật khẩu!' };
        }

        // Lưu thông tin đăng nhập
        const loginData = {
            username: account.username,
            loginTime: new Date().toISOString()
        };

        if (rememberMe) {
            // Lưu 7 ngày
            const expiryDate = new Date();
            expiryDate.setDate(expiryDate.getDate() + 7);
            loginData.expiry = expiryDate.toISOString();
            localStorage.setItem(this.REMEMBER_KEY, JSON.stringify(loginData));
        }

        // Lưu session hiện tại
        sessionStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(loginData));

        return { success: true, message: '✅ Đăng nhập thành công!', user: account };
    }

    // Kiểm tra đã đăng nhập chưa
    isLoggedIn() {
        // Kiểm tra session trước
        const sessionUser = sessionStorage.getItem(this.CURRENT_USER_KEY);
        if (sessionUser) {
            return { loggedIn: true, user: JSON.parse(sessionUser) };
        }

        // Kiểm tra remember me
        const rememberData = localStorage.getItem(this.REMEMBER_KEY);
        if (rememberData) {
            const data = JSON.parse(rememberData);
            const now = new Date();
            const expiry = new Date(data.expiry);

            if (now < expiry) {
                // Còn hạn, tự động login lại
                sessionStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(data));
                return { loggedIn: true, user: data };
            } else {
                // Hết hạn, xóa
                localStorage.removeItem(this.REMEMBER_KEY);
            }
        }

        return { loggedIn: false };
    }

    // Đăng xuất
    logout() {
        sessionStorage.removeItem(this.CURRENT_USER_KEY);
        localStorage.removeItem(this.REMEMBER_KEY);
    }

    // Lấy thông tin user hiện tại
    getCurrentUser() {
        const loginStatus = this.isLoggedIn();
        if (loginStatus.loggedIn) {
            const accounts = this.getAllAccounts();
            return accounts.find(acc => acc.username === loginStatus.user.username);
        }
        return null;
    }

    // Cập nhật stats
    updateStats(result) {
        const user = this.getCurrentUser();
        if (user) {
            const accounts = this.getAllAccounts();
            const accountIndex = accounts.findIndex(acc => acc.username === user.username);
            
            if (accountIndex !== -1) {
                accounts[accountIndex].stats.gamesPlayed++;
                if (result === 'win') {
                    accounts[accountIndex].stats.gamesWon++;
                } else if (result === 'loss') {
                    accounts[accountIndex].stats.gamesLost++;
                }
                this.saveAccounts(accounts);
            }
        }
    }
}

// Initialize Auth System
const authSystem = new AuthSystem();

// Check if on login page
if (window.location.pathname.includes('login.html')) {
    // Check if already logged in
    const loginStatus = authSystem.isLoggedIn();
    if (loginStatus.loggedIn) {
        // Redirect to menu
        window.location.href = 'menu.html';
    }

    // DOM Elements
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const showRegisterBtn = document.getElementById('showRegister');
    const showLoginBtn = document.getElementById('showLogin');
    const loginFormElement = document.getElementById('loginFormElement');
    const registerFormElement = document.getElementById('registerFormElement');

    // Functions to switch forms
    window.showLoginForm = function() {
        const container = document.querySelector('.login-forms-container');
        container.classList.remove('hidden');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        clearMessages();
    };

    window.showRegisterForm = function() {
        const container = document.querySelector('.login-forms-container');
        container.classList.remove('hidden');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        clearMessages();
    };

    // Form switching links
    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showLoginForm();
        });
    }

    if (showRegisterBtn) {
        showRegisterBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showRegisterForm();
        });
    }

    // Login form submit
    loginFormElement.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = false;

        const result = authSystem.login(username, password, rememberMe);
        
        if (result.success) {
            // Redirect to menu
            window.location.href = 'menu.html';
        } else {
            showError('loginError', result.message);
        }
    });

    // Register form submit
    registerFormElement.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('registerUsername').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;

        const result = authSystem.register(username, email, password);
        
        if (result.success) {
            showSuccess('registerSuccess', result.message);
            // Clear form
            registerFormElement.reset();
            // Redirect to menu page after 2 seconds
            setTimeout(() => {
                window.location.href = 'menu.html';
            }, 2000);
        } else {
            showError('registerError', result.message);
        }
    });

    // Helper functions
    function showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        errorElement.textContent = message;
        errorElement.classList.add('show');
        setTimeout(() => {
            errorElement.classList.remove('show');
        }, 5000);
    }

    function showSuccess(elementId, message) {
        const successElement = document.getElementById(elementId);
        successElement.textContent = message;
        successElement.classList.add('show');
    }

    function clearMessages() {
        document.querySelectorAll('.error-message, .success-message').forEach(el => {
            el.classList.remove('show');
        });
    }
}

// Check auth on game page (index.html)
if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
    window.addEventListener('DOMContentLoaded', () => {
        const loginStatus = authSystem.isLoggedIn();
        if (!loginStatus.loggedIn) {
            // Redirect to login
            window.location.href = 'login.html';
        }
    });
}
