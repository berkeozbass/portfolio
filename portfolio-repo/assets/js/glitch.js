/* =========================================================================
   2. FAST SPORADIC HERO GLITCH
   ========================================================================= */

const originalHeroText = "BERKE ÖZBAŞ";
const glitchSymbols = ["#", "$", "0", "1", "X", "Z", "Ø", "§", "!"];

function triggerHeroGlitch() {
    const heroHeading = document.getElementById('heroGlitchHeading');
    const isMotionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!heroHeading || document.hidden || isMotionReduced) {
        if (!isMotionReduced) setTimeout(triggerHeroGlitch, 2000);
        return;
    }

    const chars = originalHeroText.split("");
    const targetIdx = Math.floor(Math.random() * chars.length);

    if (chars[targetIdx] !== " ") {
        chars[targetIdx] = `<span class="glitch-char-active">${glitchSymbols[Math.floor(Math.random() * glitchSymbols.length)]}</span>`;
        heroHeading.innerHTML = chars.join("");
        setTimeout(() => {
            heroHeading.textContent = originalHeroText;
        }, 60);
    }

    // Hızlı aralık: 1.5s - 3.5s
    setTimeout(triggerHeroGlitch, 1500 + Math.random() * 2000);
}

window.initHeroGlitch = function () {
    const isMotionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isMotionReduced) {
        setTimeout(triggerHeroGlitch, 2500);
    }
};