lucide.createIcons();

document.getElementById('year').textContent = new Date().getFullYear();

const htmlElement = document.documentElement;
const themeToggleBtns = [document.getElementById('theme-toggle'), document.getElementById('theme-toggle-mobile')];

function toggleTheme() {
    if (htmlElement.classList.contains('dark')) {
        htmlElement.classList.remove('dark');
        localStorage.theme = 'light';
    } else {
        htmlElement.classList.add('dark');
        localStorage.theme = 'dark';
    }
}

themeToggleBtns.forEach(btn => {
    if (btn) btn.addEventListener('click', toggleTheme);
});

const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

mobileMenuBtn.addEventListener('click', () => {
    const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
    mobileMenuBtn.setAttribute('aria-expanded', !isExpanded);
    mobileMenu.classList.toggle('hidden');
});

mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
});

const observerOptions = { root: null, rootMargin: '0px', threshold: 0.1 };
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.reveal-on-scroll').forEach((el) => observer.observe(el));

// Contact form: posts to the bundled backend (server/server.js).
// On static hosts without the backend (e.g. GitHub Pages) it falls
// back to a direct email link instead of failing silently.
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    const statusBox = document.getElementById('form-status');
    const submitBtn = document.getElementById('contact-submit');
    const submitLabel = document.getElementById('contact-submit-label');
    const EMAIL = 'nyarko.sydney1@gmail.com';

    const STATUS_BASE = 'text-sm rounded-md px-4 py-3 border';
    const STATUS_STYLES = {
        success: 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-400 border-green-200 dark:border-green-800',
        error: 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-400 border-red-200 dark:border-red-800',
        info: 'bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-400 border-amber-200 dark:border-amber-800',
    };

    function showStatus(kind, html) {
        statusBox.className = STATUS_BASE + ' ' + STATUS_STYLES[kind];
        statusBox.innerHTML = html;
    }

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!contactForm.checkValidity()) {
            contactForm.reportValidity();
            return;
        }

        const data = Object.fromEntries(new FormData(contactForm).entries());
        submitBtn.disabled = true;
        submitLabel.textContent = 'Sending…';

        try {
            const res = await fetch('api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            const result = await res.json().catch(() => ({}));
            if (res.ok && result.ok) {
                showStatus('success', 'Thank you — your message has been sent. I will reply within one business day.');
                contactForm.reset();
            } else if (res.status === 429) {
                showStatus('error', 'Too many messages have been sent from this connection. Please try again later or email me directly.');
            } else if (res.status === 400) {
                showStatus('error', result.error || 'Please check the form fields and try again.');
            } else {
                throw new Error('Backend unavailable');
            }
        } catch {
            showStatus('info',
                'The message service is not available on this deployment. ' +
                `Please email me directly at <a href="mailto:${EMAIL}" class="font-semibold underline">${EMAIL}</a> — ` +
                'you can copy your message from the form above.');
        } finally {
            submitBtn.disabled = false;
            submitLabel.textContent = 'Send Message';
        }
    });
}
