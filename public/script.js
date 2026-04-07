// Set current year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// Professional placeholder project data
const projects = [
    {
        title: "Expense Tracker Dashboard",
        description: "A comprehensive personal finance application to track daily expenses and income. Features interactive charts, budget goals, and categorizations to help users manage their money effectively.",
        image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=800&auto=format&fit=crop",
        tags: ["JavaScript", "HTML", "CSS", "Chart.js"]
    },
    {
        title: "E-Commerce Platform Redesign",
        description: "A full-stack e-commerce solution with dynamic product routing, cart management, and seamless payments. Designed with a user-centric approach resulting in a 40% increase in conversions.",
        image: "https://images.unsplash.com/photo-1557821552-17105176677c?q=80&w=800&auto=format&fit=crop",
        tags: ["React", "Node.js", "Stripe"]
    }
];

// Inject projects into the DOM dynamically
const grid = document.getElementById('projectGrid');

projects.forEach((project, index) => {
    const card = document.createElement('div');
    card.className = 'project-card';

    // Add staggered animation delay
    card.style.animation = `fadeInUp 0.8s ease-out forwards ${0.2 * index}s`;
    card.style.opacity = '0';

    card.innerHTML = `
        <div class="project-img">
            <img src="${project.image}" alt="${project.title}" loading="lazy">
        </div>
        <div class="project-content">
            <h3 class="project-title">${project.title}</h3>
            <p class="project-desc">${project.description}</p>
            <div class="tech-stack">
                ${project.tags.map(tag => `<span class="tech-tag">${tag}</span>`).join('')}
            </div>
        </div>
    `;
    grid.appendChild(card);
});

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.project-card, .about-section, .skills-container, .section-header, .contact-wrapper').forEach(el => {
    el.style.opacity = "0";
    el.style.transform = "translateY(30px)";
    el.style.transition = "opacity 0.6s ease-out, transform 0.6s ease-out";
    observer.observe(el);
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const navbarHeight = document.querySelector('.navbar').offsetHeight;
            const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - navbarHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ─────────────────────────────────────────────
// Contact Form Logic
// ─────────────────────────────────────────────

// IMPORTANT: Replace this with your Railway deployed URL before going live.
// During local testing use 'http://localhost:3000'
const API_BASE = window.location.hostname === 'localhost'
    ? 'http://localhost:3000'
    : ''; // Empty string = same origin (when frontend is served by the Node server)

function clearErrors() {
    ['name', 'email', 'message'].forEach(id => {
        document.getElementById(`${id}-error`).textContent = '';
        document.getElementById(id).classList.remove('input-error');
    });
    const formErr = document.getElementById('form-error');
    formErr.textContent = '';
    formErr.classList.add('hidden');
}

function showFieldError(field, msg) {
    document.getElementById(`${field}-error`).textContent = msg;
    document.getElementById(field).classList.add('input-error');
}

function setLoading(loading) {
    const btn = document.getElementById('send-btn');
    const btnText = document.getElementById('btn-text');
    const btnIcon = document.getElementById('btn-icon');
    const spinner = document.getElementById('btn-spinner');

    btn.disabled = loading;
    btnText.textContent = loading ? 'Sending...' : 'Send Message';
    btnIcon.classList.toggle('hidden', loading);
    spinner.classList.toggle('hidden', !loading);
}

async function sendMessage() {
    clearErrors();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    // Client-side validation
    let valid = true;
    if (!name) { showFieldError('name', 'Name is required.'); valid = false; }
    if (!email) { showFieldError('email', 'Email is required.'); valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showFieldError('email', 'Please enter a valid email.'); valid = false; }
    if (!message) { showFieldError('message', 'Message cannot be empty.'); valid = false; }
    if (!valid) return;

    setLoading(true);

    try {
        const res = await fetch(`${API_BASE}/api/contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, message })
        });

        const data = await res.json();

        if (data.success) {
            // Show success state
            document.getElementById('contact-form-container').classList.add('hidden');
            const successBox = document.getElementById('form-success');
            document.getElementById('success-msg').textContent = data.message;
            successBox.classList.remove('hidden');
            successBox.classList.add('show');
        } else {
            const formErr = document.getElementById('form-error');
            formErr.textContent = data.error || 'Something went wrong. Please try again.';
            formErr.classList.remove('hidden');
        }
    } catch (err) {
        const formErr = document.getElementById('form-error');
        formErr.textContent = 'Could not reach the server. Please try again later.';
        formErr.classList.remove('hidden');
    } finally {
        setLoading(false);
    }
}
