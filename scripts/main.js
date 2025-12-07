// Gibbi Real Estate - Main JavaScript
// Simple interactions and smooth scrolling

document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Only prevent default if it's an anchor link (not empty hash)
            if (href !== '#' && href !== '') {
                e.preventDefault();
                
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Add animation on scroll (simple fade-in effect)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe property cards and value cards
    const cards = document.querySelectorAll('.property-card, .land-card, .value-card');
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });

    // Property Search and Filter Functionality
    const propertySearch = document.getElementById('property-search');
    const filterPrice = document.getElementById('filter-price');
    const filterBedrooms = document.getElementById('filter-bedrooms');
    const filterLocation = document.getElementById('filter-location');
    const clearFilters = document.getElementById('clear-filters');
    const propertyCards = document.querySelectorAll('.property-card[data-price]');

    function filterProperties() {
        const searchTerm = propertySearch ? propertySearch.value.toLowerCase() : '';
        const priceFilter = filterPrice ? filterPrice.value : '';
        const bedroomsFilter = filterBedrooms ? filterBedrooms.value : '';
        const locationFilter = filterLocation ? filterLocation.value : '';

        propertyCards.forEach(card => {
            const name = card.getAttribute('data-name').toLowerCase();
            const location = card.getAttribute('data-location').toLowerCase();
            const price = parseInt(card.getAttribute('data-price'));
            const bedrooms = parseInt(card.getAttribute('data-bedrooms'));

            let matchesSearch = !searchTerm || name.includes(searchTerm) || location.includes(searchTerm);
            let matchesPrice = true;
            let matchesBedrooms = !bedroomsFilter || bedrooms.toString() === bedroomsFilter || (bedroomsFilter === '5' && bedrooms >= 5);
            let matchesLocation = !locationFilter || location === locationFilter.toLowerCase();

            if (priceFilter) {
                if (priceFilter === '0-4000000') {
                    matchesPrice = price < 4000000;
                } else if (priceFilter === '4000000-5000000') {
                    matchesPrice = price >= 4000000 && price < 5000000;
                } else if (priceFilter === '5000000-6000000') {
                    matchesPrice = price >= 5000000 && price < 6000000;
                } else if (priceFilter === '6000000+') {
                    matchesPrice = price >= 6000000;
                }
            }

            if (matchesSearch && matchesPrice && matchesBedrooms && matchesLocation) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });
    }

    if (propertySearch) {
        propertySearch.addEventListener('input', filterProperties);
    }
    if (filterPrice) {
        filterPrice.addEventListener('change', filterProperties);
    }
    if (filterBedrooms) {
        filterBedrooms.addEventListener('change', filterProperties);
    }
    if (filterLocation) {
        filterLocation.addEventListener('change', filterProperties);
    }
    if (clearFilters) {
        clearFilters.addEventListener('click', function() {
            if (propertySearch) propertySearch.value = '';
            if (filterPrice) filterPrice.value = '';
            if (filterBedrooms) filterBedrooms.value = '';
            if (filterLocation) filterLocation.value = '';
            filterProperties();
        });
    }

    // Statistics Counter Animation
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    const statsObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                const target = parseInt(entry.target.getAttribute('data-target'));
                const duration = 2000;
                const increment = target / (duration / 16);
                let current = 0;

                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        entry.target.textContent = Math.floor(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        entry.target.textContent = target;
                    }
                };
                updateCounter();
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(stat => {
        statsObserver.observe(stat);
    });

    // Mortgage Calculator
    const calculateBtn = document.getElementById('calculate-btn');
    if (calculateBtn) {
        calculateBtn.addEventListener('click', function() {
            const loanAmount = parseFloat(document.getElementById('loan-amount').value) || 0;
            const downPayment = parseFloat(document.getElementById('down-payment').value) || 0;
            const interestRate = parseFloat(document.getElementById('interest-rate').value) || 0;
            const loanTerm = parseFloat(document.getElementById('loan-term').value) || 0;

            if (loanAmount <= 0 || loanTerm <= 0 || interestRate < 0) {
                alert('Please enter valid values for all fields.');
                return;
            }

            const principal = loanAmount - downPayment;
            const monthlyRate = (interestRate / 100) / 12;
            const numberOfPayments = loanTerm * 12;

            let monthlyPayment = 0;
            if (monthlyRate > 0) {
                monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
            } else {
                monthlyPayment = principal / numberOfPayments;
            }

            const totalPayment = monthlyPayment * numberOfPayments;
            const totalInterest = totalPayment - principal;

            document.getElementById('monthly-payment').textContent = 'GMD ' + monthlyPayment.toLocaleString('en-US', { maximumFractionDigits: 0 });
            document.getElementById('total-loan').textContent = 'GMD ' + principal.toLocaleString('en-US', { maximumFractionDigits: 0 });
            document.getElementById('total-interest').textContent = 'GMD ' + totalInterest.toLocaleString('en-US', { maximumFractionDigits: 0 });
            document.getElementById('total-payment').textContent = 'GMD ' + totalPayment.toLocaleString('en-US', { maximumFractionDigits: 0 });
        });
    }

    // Contact Form Validation
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !message) {
                alert('Please fill in all required fields.');
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Please enter a valid email address.');
                return;
            }

            // In a real application, you would send this data to a server
            alert('Thank you for your message! We will get back to you soon.');
            contactForm.reset();
        });
    }
});

