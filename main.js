/* ============================================
   LUXE 3D SALON - Main Application Logic
   ============================================ */

import { initScene } from './scene.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize 3D background
  try {
    initScene();
  } catch (err) {
    console.error('Failed to initialize 3D scene:', err);
  }

  // Initialize smooth scrolling for nav links
  initNavLinks();

  // Initialize contact form
  initContactForm();

  // Initialize booking button
  initBookingButton();
});

/* ---------- NAVIGATION ---------- */
function initNavLinks() {
  const navLinks = document.querySelectorAll('nav a');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');

      // Allow external or empty links to behave normally
      if (!href || href === '#' || href.startsWith('http')) {
        e.preventDefault();
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        return;
      }

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  });
}

/* ---------- CONTACT FORM ---------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const messageEl = document.getElementById('form-message');
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Collect form data
    const formData = {
      name: form.querySelector('#name').value.trim(),
      email: form.querySelector('#email').value.trim(),
      phone: form.querySelector('#phone').value.trim(),
      service: form.querySelector('#service').value,
      message: form.querySelector('#message').value.trim()
    };

    // Basic client-side validation
    if (!formData.name || !formData.email || !formData.message) {
      showMessage(messageEl, 'Please fill in all required fields.', 'error');
      return;
    }

    if (!isValidEmail(formData.email)) {
      showMessage(messageEl, 'Please enter a valid email address.', 'error');
      return;
    }

    // Show loading state
    submitBtn.disabled = true;
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    try {
      // Send to Python backend
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        showMessage(
          messageEl,
          `Thank you, ${formData.name}! Your booking request has been received. We'll contact you shortly.`,
          'success'
        );
        form.reset();
      } else {
        throw new Error(result.message || 'Something went wrong.');
      }
    } catch (err) {
      console.error('Form submission error:', err);
      showMessage(
        messageEl,
        'Sorry, we could not send your message. Please try again or call us directly.',
        'error'
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showMessage(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.className = `form-message ${type}`;
  setTimeout(() => {
    el.className = 'form-message';
  }, 6000);
}

/* ---------- BOOKING BUTTON ---------- */
function initBookingButton() {
  const bookBtn = document.querySelector('.btn-primary');
  const contactSection = document.getElementById('contact');

  if (bookBtn && contactSection) {
    bookBtn.addEventListener('click', (e) => {
      e.preventDefault();
      contactSection.scrollIntoView({ behavior: 'smooth' });
    });
  }

  const viewTourBtn = document.querySelector('.btn-outline');
  if (viewTourBtn) {
    viewTourBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const servicesSection = document.getElementById('services');
      if (servicesSection) {
        servicesSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
}
