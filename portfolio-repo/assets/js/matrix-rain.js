/* =========================================================================
   Matrix digital rain (background)
   - Acid volt glyphs on the page background
   - Pauses when the tab is hidden
   - Turns off for visitors who prefer reduced motion
   ========================================================================= */
(function () {
    const canvas = document.getElementById('matrixCanvas');
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    const fontSize = 14;
    const glyphs = '0101アイウエオカキクケコサシスセソABCDEFベルケ';
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let width = 0;
    let height = 0;
    let drops = [];
    let frame = 0;
    let rafId = null;
    let resizeTimer = null;
    let userPaused = false;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        const columns = Math.floor(width / fontSize);
        drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -40));
        ctx.fillStyle = '#07070a';
        ctx.fillRect(0, 0, width, height);
    }

    function draw() {
        frame++;
        // Draw every 4th frame: slow, calm rain and low CPU use.
        if (frame % 4 === 0) {
            ctx.fillStyle = 'rgba(7, 7, 10, 0.09)';
            ctx.fillRect(0, 0, width, height);
            ctx.font = fontSize + "px 'JetBrains Mono', monospace";
            ctx.fillStyle = '#a1d800';

            for (let i = 0; i < drops.length; i++) {
                const char = glyphs[Math.floor(Math.random() * glyphs.length)];
                const y = drops[i] * fontSize;
                ctx.fillText(char, i * fontSize, y);
                if (y > height && Math.random() > 0.985) drops[i] = 0;
                drops[i]++;
            }
        }
        rafId = requestAnimationFrame(draw);
    }

    function start() {
        if (rafId || userPaused || document.hidden || motionQuery.matches) return;
        rafId = requestAnimationFrame(draw);
    }

    function stop() {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
    }

    resize();

    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else start();
    });

    const onMotionChange = () => (motionQuery.matches ? stop() : start());
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
    else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);

    // Lets the command menu pause and resume the rain.
    window.matrixRain = {
        toggle() {
            userPaused = !userPaused;
            if (userPaused) stop();
            else start();
            canvas.classList.toggle('paused', userPaused);
            return !userPaused;
        },
        isRunning() { return !userPaused; }
    };

    start();
})();
