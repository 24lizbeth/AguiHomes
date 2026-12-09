/* =====================================================================
   BYRNE HEATING & AIR | CENTRAL SITE CONFIGURATION
   Replace the placeholders before publishing. Never put a CAPTCHA secret
   key in this file. Set the secret key in the Formspree dashboard only.
   ===================================================================== */
const SITE_CONFIG = {
    formEndpoint: 'https://formspree.io/f/YOUR_FORM_ID',
    recaptchaSiteKey: 'YOUR_RECAPTCHA_SITE_KEY',
    googleReviewsUrl: '',
    facebookUrl: '',
    instagramUrl: ''
};

/* NAVIGATION */

/* NAVIGATION */

const header = document.querySelector('.site-header');
const mobileToggle = document.querySelector('.mobile-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
const navbar = document.querySelector('.nav-shell');


/* HEADER BACKGROUND ON SCROLL */

function updateHeader() {
    if (header) {
        header.classList.toggle('scrolled', window.scrollY > 20);
    }
}

updateHeader();

window.addEventListener('scroll', updateHeader, {
    passive: true
});


/* MOBILE MENU */

function closeMobileMenu() {
    if (mobileMenu) mobileMenu.hidden = true;

    if (mobileToggle) {
        mobileToggle.setAttribute('aria-expanded', 'false');
    }

    if (header) header.classList.remove('menu-open');
}

if (mobileToggle && mobileMenu) {

    mobileToggle.addEventListener('click', () => {

        const open = mobileMenu.hidden;

        mobileMenu.hidden = !open;
        mobileToggle.setAttribute('aria-expanded', String(open));

        if (header) {
            header.classList.toggle('menu-open', open);
        }

    });

    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

}


/* CLOSE AN INDIVIDUAL DROPDOWN */

function closeMenu(menu) {

    menu.classList.remove('active');

    menu.querySelectorAll('.active').forEach(item => {
        item.classList.remove('active');
    });

    menu.querySelectorAll('.dropdown-toggle').forEach(button => {
        button.setAttribute('aria-expanded', 'false');
    });

}


/* CLOSE ALL DESKTOP DROPDOWNS */

function closeAllDropdowns() {

    if (!navbar) return;

    navbar.querySelectorAll('.nav-menu > li').forEach(item => {
        closeMenu(item);
    });

}


/* MULTILEVEL DROPDOWNS */

if (navbar) {

    navbar.addEventListener('click', event => {

        const button = event.target.closest('.dropdown-toggle');

        if (!button) return;

        const parent = button.parentElement;

        const isOpen = parent.classList.contains('active');

        // Close other items at the SAME level.
        Array.from(parent.parentElement.children).forEach(item => {
            closeMenu(item);
        });

        // Open only the selected dropdown.
        if (!isOpen) {
            parent.classList.add('active');
            button.setAttribute('aria-expanded', 'true');
        }

    });

}


/* CLOSE WHEN CLICKING OUTSIDE THE NAVIGATION */

document.addEventListener('click', event => {

    if (navbar && !navbar.contains(event.target)) {
        closeAllDropdowns();
    }

});


/* CLOSE WHEN PRESSING ESCAPE */

document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

        const mobileWasOpen = mobileMenu && !mobileMenu.hidden;
        const openButton = navbar?.querySelector(
            '.nav-menu > li.active > .dropdown-toggle'
        );

        closeMobileMenu();
        closeAllDropdowns();

        if (mobileWasOpen && mobileToggle) {
            mobileToggle.focus();
        } else if (openButton) {
            openButton.focus();
        }

    }

});


/* RESET MENUS WHEN SWITCHING SCREEN SIZES */

window.matchMedia('(min-width: 781px)')
    .addEventListener('change', event => {

        closeAllDropdowns();

        if (event.matches) {
            closeMobileMenu();
        }

    });

/* REVIEW AND SOCIAL LINKS | No fabricated review ratings or accounts. */
const externalLinks = {
    reviews: SITE_CONFIG.googleReviewsUrl,
    facebook: SITE_CONFIG.facebookUrl,
    instagram: SITE_CONFIG.instagramUrl
};
document.querySelectorAll('[data-external]').forEach(link => {
    const url = externalLinks[link.dataset.external];
    if (url) {
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
    } else {
        link.addEventListener('click', event => {
            event.preventDefault();
            const original = link.getAttribute('aria-label') || link.textContent.trim();
            window.alert(`${original} — link not configured yet.`);
        });
    }
});

/* FORM SETUP | Shared configuration, native HTML inputs on every page. */
const forms = document.querySelectorAll('.service-form');
const endpointReady = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(SITE_CONFIG.formEndpoint);
const captchaReady = SITE_CONFIG.recaptchaSiteKey !== 'YOUR_RECAPTCHA_SITE_KEY' && Boolean(SITE_CONFIG.recaptchaSiteKey);

window.renderByrneCaptchas = function () {
    forms.forEach(form => {
        const widget = form.querySelector('.captcha-widget');
        const placeholder = form.querySelector('.captcha-placeholder');
        widget.dataset.widgetId = window.grecaptcha.render(widget, {
            sitekey: SITE_CONFIG.recaptchaSiteKey
        });
        placeholder.hidden = true;
    });
};

if (captchaReady) {
    const script = document.createElement('script');
    script.src = 'https://www.google.com/recaptcha/api.js?onload=renderByrneCaptchas&render=explicit';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
}

forms.forEach(form => {
    form.action = SITE_CONFIG.formEndpoint;
    const status = form.querySelector('.form-status');
    const submitButton = form.querySelector('button[type="submit"]');
    const checkboxes = [...form.querySelectorAll('input[type="checkbox"]')];

    function validateServices() {
        const selected = checkboxes.some(checkbox => checkbox.checked);
        checkboxes[0].setCustomValidity(selected ? '' : 'Please select at least one service.');
        return selected;
    }
    checkboxes.forEach(checkbox => checkbox.addEventListener('change', validateServices));

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (!validateServices()) {
            form.reportValidity();
            return;
        }
        if (!endpointReady || !captchaReady) {
            status.textContent = 'Online requests are not configured yet. Please call (972) 800-9993 to request your free estimate.';
            return;
        }
        const widgetId = form.querySelector('.captcha-widget').dataset.widgetId;
        if (!window.grecaptcha || widgetId === undefined || !window.grecaptcha.getResponse(Number(widgetId))) {
            status.textContent = 'Please complete the reCAPTCHA security check.';
            return;
        }
        submitButton.disabled = true;
        status.textContent = 'Sending your request…';
        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' }
            });
            if (!response.ok) throw new Error('Submission failed');
            form.reset();
            checkboxes[0].setCustomValidity('');
            status.textContent = 'Thank you! Your service request has been sent.';
        } catch (error) {
            status.textContent = 'Your request could not be sent. Please try again or call (972) 800-9993.';
        } finally {
            window.grecaptcha.reset(Number(widgetId));
            submitButton.disabled = false;
        }
    });
});

/* Auto-update the copyright year. */
document.querySelectorAll('[data-year]').forEach(element => {
    element.textContent = new Date().getFullYear();
});



const navbar = document.querySelector(".navbar");

// Close a menu and all its nested dropdowns
function closeMenu(menu) {
    menu.classList.remove("active");

    menu.querySelectorAll(".active").forEach(item => {
        item.classList.remove("active");
    });

    menu.querySelectorAll(".dropdown-toggle").forEach(button => {
        button.setAttribute("aria-expanded", "false");
    });
}

// Handle dropdown clicks
navbar.addEventListener("click", function(event) {

    const button = event.target.closest(".dropdown-toggle");

    if (!button) return;

    const parent = button.parentElement;
    const isOpen = parent.classList.contains("active");

    // Close other dropdowns at the same level
    Array.from(parent.parentElement.children).forEach(item => {
        closeMenu(item);
    });

    // Open selected dropdown
    if (!isOpen) {
        parent.classList.add("active");
        button.setAttribute("aria-expanded", "true");
    }

});

// Close all dropdowns when clicking outside
document.addEventListener("click", function(event) {

    if (!navbar.contains(event.target)) {
        navbar.querySelectorAll(".nav-link").forEach(item => {
            closeMenu(item);
        });
    }

});

// Close dropdowns when pressing Escape
document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {
        navbar.querySelectorAll(".nav-item").forEach(item => {
            closeMenu(item);
        });
    }

});
