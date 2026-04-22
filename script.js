// ==================== GLOBAL STATE MANAGEMENT ====================
let currentUser = null;
let bookings = [];

// Load data from localStorage on page load
document.addEventListener('DOMContentLoaded', () => {
    loadUserSession();
    loadBookings();
    setupEventListeners();
    updateAuthUI();
});

// ==================== AUTHENTICATION FUNCTIONS ====================
function loadUserSession() {
    const user = localStorage.getItem('glowupUser');
    if (user) {
        currentUser = JSON.parse(user);
    }
}

function saveUserSession(user) {
    currentUser = user;
    localStorage.setItem('glowupUser', JSON.stringify(user));
}

function signOut() {
    currentUser = null;
    localStorage.removeItem('glowupUser');
    updateAuthUI();
    window.location.href = 'index.html';
}

function updateAuthUI() {
    const signInLi = document.getElementById('signInLi');
    const signOutLi = document.getElementById('signOutLi');

    if (currentUser) {
        if (signInLi) signInLi.style.display = 'none';
        if (signOutLi) signOutLi.style.display = 'block';
    } else {
        if (signInLi) signInLi.style.display = 'block';
        if (signOutLi) signOutLi.style.display = 'none';
    }
}

// ==================== BOOKING FUNCTIONS ====================
function loadBookings() {
    const stored = localStorage.getItem('glowupBookings');
    bookings = stored ? JSON.parse(stored) : [];
}

function saveBookings() {
    localStorage.setItem('glowupBookings', JSON.stringify(bookings));
}

function addBooking(bookingData) {
    if (!currentUser) {
        showAlert('Please sign in to book an appointment', 'error');
        window.location.href = 'login.html';
        return;
    }

    const booking = {
        id: Date.now(),
        userId: currentUser.email,
        ...bookingData,
        status: 'pending',
        bookedAt: new Date().toLocaleDateString()
    };

    bookings.push(booking);
    saveBookings();
    return booking;
}

function cancelBooking(bookingId) {
    const index = bookings.findIndex(b => b.id === bookingId && b.userId === currentUser.email);
    if (index !== -1) {
        bookings.splice(index, 1);
        saveBookings();
        return true;
    }
    return false;
}

function getUserBookings() {
    if (!currentUser) return [];
    return bookings.filter(b => b.userId === currentUser.email);
}

// ==================== MODAL FUNCTIONS ====================
function openBookingModal() {
    if (!currentUser) {
        showAlert('Please sign in first to book an appointment', 'info');
        window.location.href = 'login.html';
        return;
    }
    const modal = document.getElementById('bookingModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeBookingModal() {
    const modal = document.getElementById('bookingModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
    // Navigation - Book buttons
    const bookBtn = document.getElementById('bookBtn');
    const heroBtnBook = document.getElementById('heroBtnBook');
    
    if (bookBtn) {
        bookBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openBookingModal();
        });
    }
    
    if (heroBtnBook) {
        heroBtnBook.addEventListener('click', openBookingModal);
    }

    // Modal controls
    const closeModal = document.getElementById('closeModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const bookingForm = document.getElementById('bookingForm');

    if (closeModal) {
        closeModal.addEventListener('click', closeBookingModal);
    }

    if (modalOverlay) {
        modalOverlay.addEventListener('click', closeBookingModal);
    }

    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmit);
    }

    // Sign out button
    const signOutBtn = document.getElementById('signOutBtn');
    if (signOutBtn) {
        signOutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            signOut();
        });
    }

    // Hamburger menu
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        navMenu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeBookingModal();
        }
    });
}

// ==================== FORM HANDLING ====================
function handleBookingSubmit(e) {
    e.preventDefault();

    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        service: document.getElementById('service').value,
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        notes: document.getElementById('notes').value
    };

    // Validate date is not in the past
    const selectedDate = new Date(formData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        showAlert('Please select a future date', 'error');
        return;
    }

    // Add booking
    const booking = addBooking(formData);

    if (booking) {
        // Show success message
        showAlert(`Booking confirmed! Your ${formData.service} appointment is scheduled for ${formatDate(formData.date)} at ${formData.time}`, 'success');

        // Reset form
        document.getElementById('bookingForm').reset();

        // Close modal after a delay
        setTimeout(() => {
            closeBookingModal();
        }, 1500);
    }
}

// ==================== UTILITY FUNCTIONS ====================
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString('en-IN', options);
}

function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

function showAlert(message, type = 'info') {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;

    // Add to page
    document.body.appendChild(alert);

    // Add CSS for alerts
    addAlertStyles();

    // Remove after 3 seconds
    setTimeout(() => {
        alert.remove();
    }, 3000);
}

function addAlertStyles() {
    if (document.getElementById('alert-styles')) return;

    const style = document.createElement('style');
    style.id = 'alert-styles';
    style.innerHTML = `
        .alert {
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            z-index: 300;
            animation: slideInAlert 0.3s ease;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            font-weight: 500;
            max-width: 400px;
        }

        .alert-success {
            background: #d4edda;
            color: #155724;
            border-left: 4px solid #28a745;
        }

        .alert-error {
            background: #f8d7da;
            color: #721c24;
            border-left: 4px solid #f5365c;
        }

        .alert-info {
            background: #d1ecf1;
            color: #0c5460;
            border-left: 4px solid #17a2b8;
        }

        .alert i {
            font-size: 1.2rem;
        }

        @keyframes slideInAlert {
            from {
                opacity: 0;
                transform: translateX(100px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }

        @media (max-width: 480px) {
            .alert {
                right: 10px;
                left: 10px;
                max-width: none;
            }
        }
    `;

    document.head.appendChild(style);
}

// ==================== SET MINIMUM DATE FOR DATE INPUT ====================
window.addEventListener('load', () => {
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
        }
    });
});

// ==================== PAGE-SPECIFIC FUNCTIONS ====================

// Login Page
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
}

function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (email && password) {
        // Simple validation - in a real app, this would be server-side
        const user = {
            email: email,
            name: email.split('@')[0]
        };

        saveUserSession(user);
        showAlert('Welcome back! 💫', 'success');

        setTimeout(() => {
            window.location.href = 'bookings.html';
        }, 1500);
    } else {
        showAlert('Please fill in all fields', 'error');
    }
}

// Bookings Page
if (document.querySelector('.bookings-container')) {
    displayUserBookings();
}

function displayUserBookings() {
    if (!currentUser) {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
        return;
    }

    const userBookings = getUserBookings();
    const bookingsList = document.querySelector('.bookings-list');

    if (!bookingsList) return;

    bookingsList.innerHTML = '';

    if (userBookings.length === 0) {
        bookingsList.innerHTML = `
            <div style="grid-column: 1 / -1;">
                <div class="no-bookings">
                    <i class="fas fa-calendar-check"></i>
                    <h3>No Bookings Yet</h3>
                    <p>You haven't booked any appointments yet. Let's change that! ✨</p>
                    <a href="index.html" class="view-all-btn" style="margin-top: 1.5rem;">Book Your First Appointment</a>
                </div>
            </div>
        `;
        return;
    }

    userBookings.forEach(booking => {
        const bookingCard = document.createElement('div');
        bookingCard.className = 'booking-card';
        bookingCard.innerHTML = `
            <h3>${booking.service}</h3>
            <div class="booking-detail">
                <i class="fas fa-user"></i>
                <span>${booking.name}</span>
            </div>
            <div class="booking-detail">
                <i class="fas fa-calendar"></i>
                <span>${formatDate(booking.date)}</span>
            </div>
            <div class="booking-detail">
                <i class="fas fa-clock"></i>
                <span>${formatTime(booking.time)}</span>
            </div>
            <div class="booking-detail">
                <i class="fas fa-phone"></i>
                <span>${booking.phone}</span>
            </div>
            ${booking.notes ? `
                <div class="booking-detail">
                    <i class="fas fa-sticky-note"></i>
                    <span>${booking.notes}</span>
                </div>
            ` : ''}
            <span class="booking-status ${booking.status}">${booking.status.toUpperCase()}</span>
            <button class="cancel-btn" onclick="handleCancelBooking(${booking.id})">Cancel Booking</button>
        `;
        bookingsList.appendChild(bookingCard);
    });
}

function handleCancelBooking(bookingId) {
    if (confirm('Are you sure you want to cancel this booking?')) {
        cancelBooking(bookingId);
        displayUserBookings();
        showAlert('Booking cancelled successfully', 'success');
    }
}
