/* =========================================================================
   Navigation highlight, pointer spotlight on the grid, scroll animations
   ========================================================================= */
(function () {
    /* --- Hero title glitch (glitch.js) --- */
    if (typeof window.initHeroGlitch === 'function') window.initHeroGlitch();

    /* --- Grid spotlight follows the pointer --- */
    const spotlight = document.getElementById('gridSpotlight');
    if (spotlight && window.matchMedia('(pointer: fine)').matches) {
        let x = -500;
        let y = -500;
        let queued = false;
        window.addEventListener('mousemove', (e) => {
            x = e.clientX;
            y = e.clientY;
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => {
                spotlight.style.setProperty('--mx', x + 'px');
                spotlight.style.setProperty('--my', y + 'px');
                queued = false;
            });
        }, { passive: true });
    }

    /* --- Copy buttons (email address) --- */
    document.querySelectorAll('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const done = (text) => {
                btn.textContent = text;
                setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
            };
            if (!navigator.clipboard) return done('Select it');
            navigator.clipboard.writeText(btn.dataset.copy).then(() => done('Copied'), () => done('Select it'));
        });
    });

    const animated = document.querySelectorAll('.reveal, .rise');

    if (!('IntersectionObserver' in window)) {
        animated.forEach((el) => el.classList.add('in-view'));
        return;
    }

    /* --- Highlight the menu link for the section in view --- */
    const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = '#' + entry.target.id;
            navLinks.forEach((link) => {
                const on = link.getAttribute('href') === id;
                link.classList.toggle('active', on);
                if (on) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-40% 0px -55% 0px' });

    sections.forEach((section) => navObserver.observe(section));

    /* --- Fade in sections; project cards rise one after another --- */
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries
            .filter((entry) => entry.isIntersecting)
            .forEach((entry, i) => {
                if (entry.target.classList.contains('rise')) {
                    entry.target.style.transitionDelay = (i * 160) + 'ms';
                    // Clear the delay afterwards so hover effects stay instant.
                    setTimeout(() => { entry.target.style.transitionDelay = ''; }, 1600 + i * 160);
                }
                entry.target.classList.add('in-view');
                observer.unobserve(entry.target);
            });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    animated.forEach((el) => revealObserver.observe(el));
})();
