/* =========================================================================
   Wave interference field (hero background)
   Two circular wave sources: one fixed, one that follows the pointer
   (or drifts on its own on touch screens). Where the waves meet, they add
   up into bright fringes or cancel out, like a two-source ripple tank.
   Reduced motion: one still frame.
   ========================================================================= */
(function () {
    const hero = document.querySelector('.hero');
    const canvas = document.getElementById('waveCanvas');
    if (!hero || !canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const CELL = 12;                   // spacing of the dot lattice, px
    const WAVELENGTH = 84;             // px
    const K = (2 * Math.PI) / WAVELENGTH;
    const OMEGA = 2.4;                 // rad/s
    const DAMPING = 650;               // px, how fast a wave fades with distance

    let width = 0;
    let height = 0;
    let pointer = null;                // target position of the moving source
    let source = { x: 0, y: 0 };       // smoothed position of the moving source
    let rafId = null;
    let inView = true;
    let last = 0;
    const startTime = performance.now();

    function resize() {
        const rect = hero.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = rect.width;
        height = rect.height;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (!source.x) source = { x: width * 0.62, y: height * 0.5 };
        draw(performance.now());
    }

    function draw(now) {
        const t = (now - startTime) / 1000;
        const s1x = width * 0.84;
        const s1y = height * 0.42;

        let goalX;
        let goalY;
        if (pointer) {
            goalX = pointer.x;
            goalY = pointer.y;
        } else {
            const r = Math.min(width, height) * 0.22;
            goalX = width * 0.64 + Math.cos(t * 0.35) * r;
            goalY = height * 0.55 + Math.sin(t * 0.35) * r;
        }
        source.x += (goalX - source.x) * 0.08;
        source.y += (goalY - source.y) * 0.08;

        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = '#a1d800';

        const phase = OMEGA * t;
        for (let y = CELL / 2; y < height; y += CELL) {
            for (let x = CELL / 2; x < width; x += CELL) {
                const r1 = Math.hypot(x - s1x, y - s1y);
                const r2 = Math.hypot(x - source.x, y - source.y);
                const a = Math.cos(K * r1 - phase) / (1 + r1 / DAMPING)
                        + Math.cos(K * r2 - phase) / (1 + r2 / DAMPING);
                const intensity = (a * a) / 4;      // 0 … 1
                if (intensity < 0.05) continue;
                const size = 1 + intensity * 2.4;
                ctx.globalAlpha = Math.min(0.6, intensity * 0.6);
                ctx.fillRect(x - size / 2, y - size / 2, size, size);
            }
        }
        ctx.globalAlpha = 1;
    }

    function loop(now) {
        rafId = null;
        if (!inView || document.hidden || motionQuery.matches) return;
        if (now - last > 33) {          // about 30 frames a second
            last = now;
            draw(now);
        }
        rafId = requestAnimationFrame(loop);
    }

    function start() {
        if (!rafId && inView && !document.hidden && !motionQuery.matches) rafId = requestAnimationFrame(loop);
    }

    hero.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = hero.getBoundingClientRect();
        pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { pointer = null; });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
    });

    document.addEventListener('visibilitychange', start);
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', () => (motionQuery.matches ? draw(performance.now()) : start()));

    if ('IntersectionObserver' in window) {
        const heroObserver = new IntersectionObserver((entries) => {
            inView = entries[0].isIntersecting;
            start();
        });
        heroObserver.observe(hero);
    }

    resize();
    start();
})();
