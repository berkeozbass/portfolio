/* =========================================================================
   Smooth scrolling
   - Mouse wheel: the page glides toward where you scrolled to
   - Menu and button links: a slow, eased glide to the section
   Touch screens keep native scrolling. Off for reduced motion.
   ========================================================================= */
(function () {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const LERP = 0.07;          // lower = slower, softer glide
    const LINK_DURATION = 1600; // ms for menu / button links
    const HEADER_OFFSET = 72;

    let current = window.scrollY;
    let target = current;
    let rafId = null;
    let tween = null;
    let driving = false;

    const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
    const clamp = (v) => Math.max(0, Math.min(maxScroll(), v));
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    function frame(now) {
        if (tween) {
            const t = Math.min(1, (now - tween.start) / tween.duration);
            current = tween.from + (tween.to - tween.from) * easeInOutCubic(t);
            if (t >= 1) {
                tween = null;
                target = current;
            }
        } else {
            current += (target - current) * LERP;
            if (Math.abs(target - current) < 0.5) current = target;
        }

        window.scrollTo(0, current);

        if (tween || current !== target) {
            rafId = requestAnimationFrame(frame);
        } else {
            rafId = null;
            driving = false;
        }
    }

    function run() {
        driving = true;
        if (!rafId) rafId = requestAnimationFrame(frame);
    }

    // Keep in step with scrolling we didn't drive (keyboard, scrollbar, touch).
    window.addEventListener('scroll', () => {
        if (!driving) current = target = window.scrollY;
    }, { passive: true });

    window.addEventListener('wheel', (e) => {
        if (motionQuery.matches || !finePointer.matches || e.ctrlKey) return;
        if (e.target.closest && e.target.closest('[data-native-scroll]')) return;
        e.preventDefault();
        tween = null;
        if (!driving) current = target = window.scrollY;
        let delta = e.deltaY;
        if (e.deltaMode === 1) delta *= 40;
        else if (e.deltaMode === 2) delta *= window.innerHeight;
        target = clamp(target + delta);
        run();
    }, { passive: false });

    // Glide to an element; used by links and by the command menu.
    function glideTo(section) {
        const atTop = section.id === 'top';
        const to = clamp(section.getBoundingClientRect().top + window.scrollY - (atTop ? 0 : HEADER_OFFSET));

        if (motionQuery.matches) {
            window.scrollTo(0, to);
        } else {
            current = window.scrollY;
            tween = { from: current, to: to, start: performance.now(), duration: LINK_DURATION };
            target = to;
            run();
        }

        // Move keyboard focus to the section, as a normal link jump would.
        if (!section.hasAttribute('tabindex') && !section.matches('a, button, input')) section.setAttribute('tabindex', '-1');
        section.focus({ preventScroll: true });
    }

    window.smoothScrollTo = glideTo;

    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;
        const id = link.getAttribute('href');
        if (id.length < 2) return;
        const section = document.querySelector(id);
        if (!section) return;
        e.preventDefault();
        glideTo(section);
    });

    // Re-measure the page if it changes size mid-glide.
    window.addEventListener('resize', () => { target = clamp(target); });
})();
