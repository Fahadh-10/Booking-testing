class BookingApp {
    constructor() {
        this.bookings = JSON.parse(localStorage.getItem('bookings')) || [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderBookings();
        this.setMinDate();
    }

    setupEventListeners() {
        const form = document.getElementById('bookingForm');
        form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    setMinDate() {
        const dateInput = document.getElementById('bookingDate');
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }

    handleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const booking = {
            id: Date.now().toString(),
            customerName: formData.get('customerName'),
            customerEmail: formData.get('customerEmail'),
            bookingDate: formData.get('bookingDate'),
            bookingTime: formData.get('bookingTime'),
            serviceType: formData.get('serviceType'),
            createdAt: new Date().toLocaleString()
        };

        // Validate the booking
        if (this.validateBooking(booking)) {
            this.addBooking(booking);
            this.showMessage('Booking created successfully!', 'success');
            e.target.reset();
            this.setMinDate(); // Reset min date after form reset
        } else {
            this.showMessage('Please check your booking details and try again.', 'error');
        }
    }

    validateBooking(booking) {
        // Check if all required fields are filled
        const required = ['customerName', 'customerEmail', 'bookingDate', 'bookingTime', 'serviceType'];
        for (let field of required) {
            if (!booking[field] || booking[field].trim() === '') {
                return false;
            }
        }

        // Check if date is not in the past
        const bookingDateTime = new Date(`${booking.bookingDate}T${booking.bookingTime}`);
        const now = new Date();
        if (bookingDateTime <= now) {
            this.showMessage('Booking date and time must be in the future.', 'error');
            return false;
        }

        // Check for duplicate bookings (same email, date, and time)
        const duplicate = this.bookings.find(b => 
            b.customerEmail === booking.customerEmail &&
            b.bookingDate === booking.bookingDate &&
            b.bookingTime === booking.bookingTime
        );
        
        if (duplicate) {
            this.showMessage('You already have a booking at this date and time.', 'error');
            return false;
        }

        return true;
    }

    addBooking(booking) {
        this.bookings.push(booking);
        this.saveBookings();
        this.renderBookings();
    }

    deleteBooking(id) {
        this.bookings = this.bookings.filter(booking => booking.id !== id);
        this.saveBookings();
        this.renderBookings();
        this.showMessage('Booking deleted successfully!', 'success');
    }

    saveBookings() {
        localStorage.setItem('bookings', JSON.stringify(this.bookings));
    }

    renderBookings() {
        const container = document.getElementById('bookingsList');
        
        if (this.bookings.length === 0) {
            container.innerHTML = '<p class="no-bookings">No bookings yet. Create your first booking above!</p>';
            return;
        }

        // Sort bookings by date and time
        const sortedBookings = this.bookings.sort((a, b) => {
            const dateA = new Date(`${a.bookingDate}T${a.bookingTime}`);
            const dateB = new Date(`${b.bookingDate}T${b.bookingTime}`);
            return dateA - dateB;
        });

        const bookingsHTML = sortedBookings.map(booking => {
            const bookingDate = new Date(`${booking.bookingDate}T${booking.bookingTime}`);
            const formattedDate = bookingDate.toLocaleDateString();
            const formattedTime = bookingDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            return `
                <div class="booking-item">
                    <h3>${booking.customerName}</h3>
                    <p><strong>Email:</strong> ${booking.customerEmail}</p>
                    <p><strong>Date:</strong> ${formattedDate}</p>
                    <p><strong>Time:</strong> ${formattedTime}</p>
                    <div class="booking-meta">
                        <span class="service-badge">${booking.serviceType}</span>
                        <button class="delete-btn" onclick="bookingApp.deleteBooking('${booking.id}')">Delete</button>
                    </div>
                    <p style="font-size: 0.8rem; color: #888; margin-top: 8px;">Created: ${booking.createdAt}</p>
                </div>
            `;
        }).join('');

        container.innerHTML = bookingsHTML;
    }

    showMessage(message, type) {
        // Remove any existing messages
        const existingMessage = document.querySelector('.success-message, .error-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `${type}-message`;
        messageDiv.textContent = message;

        const form = document.getElementById('bookingForm');
        form.insertBefore(messageDiv, form.firstChild);

        // Remove message after 5 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.bookingApp = new BookingApp();
});

// Add some sample data for testing (only if no bookings exist)
document.addEventListener('DOMContentLoaded', () => {
    if (window.bookingApp.bookings.length === 0) {
        // Add a sample booking for demonstration
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const sampleBooking = {
            id: 'sample-1',
            customerName: 'Demo User',
            customerEmail: 'demo@example.com',
            bookingDate: tomorrow.toISOString().split('T')[0],
            bookingTime: '14:00',
            serviceType: 'testing',
            createdAt: new Date().toLocaleString()
        };
        
        window.bookingApp.bookings.push(sampleBooking);
        window.bookingApp.saveBookings();
        window.bookingApp.renderBookings();
    }
});