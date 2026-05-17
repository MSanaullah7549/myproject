// ===== UTILITY FUNCTIONS =====
console.log('MyWeb Application Loaded');

// ===== FORM HANDLING =====
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
});

function initializeEventListeners() {
    // Contact Form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }

    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }

    // Register Form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterSubmit);
    }

    // Dashboard Navigation
    initializeDashboardNavigation();
    loadDashboardUser();
}

// Contact Form Submission
function handleContactSubmit(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        subject: document.getElementById('subject').value,
        message: document.getElementById('message').value
    };

    console.log('Contact Form Data:', formData);
    
    // Send to backend
    fetch('/contact/submit', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
        alert('Thank you! We will get back to you soon.');
        document.getElementById('contactForm').reset();
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error sending message. Please try again.');
    });
}

// Login Form Submission
function handleLoginSubmit(e) {
    e.preventDefault();
    
    const loginData = {
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        remember: document.getElementById('remember').checked
    };

    console.log('Login Data:', loginData);
    
    fetch('/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
    })
    .then(async response => {
        const data = await response.json();
        if (response.ok && data.success) {
            window.location.href = '/dashboard';
        } else {
            alert(data.message || 'Invalid credentials');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Login failed. Please try again.');
    });
}

// Register Form Submission
function handleRegisterSubmit(e) {
    e.preventDefault();
    
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }

    const registerData = {
        username: document.getElementById('username').value,
        email: document.getElementById('email').value,
        password: password
    };

    console.log('Register Data:', registerData);
    
    fetch('/auth/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(registerData)
    })
    .then(response => response.json())
    .then(data => {
        alert('Account created successfully! Please log in.');
        window.location.href = '/login.html';
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Registration failed. Please try again.');
    });
}

// ===== PROJECT FILTERING =====
function filterProjects(category) {
    const projects = document.querySelectorAll('.project-card');
    const buttons = document.querySelectorAll('.filter-btn');

    // Update button states
    buttons.forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Filter projects
    projects.forEach(project => {
        if (category === 'all') {
            project.style.display = 'block';
        } else if (project.dataset.category === category) {
            project.style.display = 'block';
        } else {
            project.style.display = 'none';
        }
    });
}

// ===== DASHBOARD FUNCTIONS =====
function initializeDashboardNavigation() {
    const sidebarLinks = document.querySelectorAll('.sidebar-menu a');
    
    sidebarLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all
            sidebarLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            // Hide all sections
            document.querySelectorAll('.dashboard-section').forEach(section => {
                section.style.display = 'none';
            });

            // Show selected section
            const sectionId = this.getAttribute('href');
            const section = document.querySelector(sectionId);
            if (section) {
                section.style.display = 'block';
            }
        });
    });

    // Set first section as active
    if (sidebarLinks.length > 0) {
        sidebarLinks[0].classList.add('active');
    }
}

function addProject() {
    const projectName = prompt('Enter project name:');
    if (projectName) {
        alert(`Project "${projectName}" created successfully!`);
        // Add logic to add project to list
    }
}

function saveProfile() {
    const profileData = {
        email: document.getElementById('user-email').value,
        name: document.getElementById('user-name').value,
        profileImage: document.getElementById('user-profile-image').value,
        bio: document.getElementById('user-bio').value
    };

    const avatarImage = document.getElementById('avatarImage');
    const avatarInitials = document.getElementById('avatarInitials');
    const usernameEl = document.getElementById('username');

    if (profileData.profileImage) {
        avatarImage.src = profileData.profileImage;
        avatarImage.style.display = 'block';
        avatarInitials.style.display = 'none';
    } else {
        const initials = profileData.name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();
        avatarImage.style.display = 'none';
        avatarInitials.style.display = 'inline-flex';
        avatarInitials.textContent = initials;
    }

    if (usernameEl) {
        usernameEl.textContent = `Welcome, ${profileData.name || 'User'}`;
    }

    console.log('Profile Data:', profileData);
    alert('Profile updated successfully!');
}

function loadDashboardUser() {
    const usernameEl = document.getElementById('username');
    const userAvatarWrap = document.getElementById('userAvatar');
    const avatarImage = document.getElementById('avatarImage');
    const avatarInitials = document.getElementById('avatarInitials');
    const userEmailInput = document.getElementById('user-email');
    const userNameInput = document.getElementById('user-name');
    const profileImageInput = document.getElementById('user-profile-image');

    if (!usernameEl) return;

    fetch('/auth/me', {
        method: 'GET',
        credentials: 'same-origin'
    })
    .then(async response => {
        if (!response.ok) {
            window.location.href = '/login.html';
            return;
        }

        const data = await response.json();
        if (data.success && data.user) {
            const name = data.user.username || data.user.email || 'User';
            const initials = name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();
            const profileImage = data.user.profileImage || data.user.profile_image || '';

            if (profileImage) {
                avatarImage.src = profileImage;
                avatarImage.style.display = 'block';
                avatarInitials.style.display = 'none';
            } else {
                avatarImage.style.display = 'none';
                avatarInitials.style.display = 'inline-flex';
                avatarInitials.textContent = initials;
            }

            usernameEl.textContent = `Welcome, ${name}`;
            if (userEmailInput) userEmailInput.value = data.user.email || '';
            if (userNameInput) userNameInput.value = data.user.username || '';
            if (profileImageInput) profileImageInput.value = profileImage;
        } else {
            window.location.href = '/login.html';
        }
    })
    .catch(() => {
        window.location.href = '/login.html';
    });
}

function logout() {
    localStorage.removeItem('authToken');
    fetch('/auth/logout', {
        method: 'POST'
    }).finally(() => {
        alert('Logged out successfully!');
        window.location.href = '/index.html';
    });
}

// ===== SMOOTH SCROLLING =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            document.querySelector(href).scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// ===== SCROLL EFFECT =====
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
    }
});

// ===== FORM VALIDATION =====
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

// ===== ANALYTICS (Basic Tracking) =====
function trackEvent(eventName, eventData) {
    console.log(`Event: ${eventName}`, eventData);
    // In production, send to analytics service
}

// Track page views
trackEvent('pageView', {
    page: window.location.pathname,
    timestamp: new Date()
});

// ===== LAZY LOADING =====
if ('IntersectionObserver' in window) {
    const images = document.querySelectorAll('img');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.src;
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// ===== RESPONSIVE MENU =====
function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks) {
        navLinks.classList.toggle('active');
    }
}

// ===== LOCAL STORAGE UTILITIES =====
const storage = {
    set: function(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error('Storage error:', e);
        }
    },
    get: function(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('Storage error:', e);
            return null;
        }
    },
    remove: function(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.error('Storage error:', e);
        }
    }
};

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ===== API HELPER =====
const api = {
    baseUrl: window.location.origin,
    
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const token = storage.get('authToken');

        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    get(endpoint) {
        return this.request(endpoint);
    },

    post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    delete(endpoint) {
        return this.request(endpoint, {
            method: 'DELETE'
        });
    }
};

// ===== INITIALIZATION =====
console.log('All features initialized successfully');
