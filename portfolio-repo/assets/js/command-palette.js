/* =========================================================================
   Command menu (Ctrl+K / ⌘K)
   Jump to sections and projects, open links, copy the page link,
   inspect every packet or pause the matrix rain from the keyboard.
   ========================================================================= */
(function () {
    const root = document.getElementById('palette');
    const input = document.getElementById('paletteInput');
    const list = document.getElementById('paletteList');
    const openBtn = document.getElementById('paletteOpen');
    const toast = document.getElementById('toast');
    const site = document.querySelector('.site');
    if (!root || !input || !list) return;

    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    document.querySelectorAll('.shortcut-key').forEach((el) => { el.textContent = isMac ? '⌘K' : 'Ctrl K'; });

    let items = [];
    let filtered = [];
    let active = 0;
    let lastFocus = null;
    let toastTimer = null;

    function showToast(text) {
        if (!toast) return;
        toast.textContent = text;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }

    function openLink(href) {
        const a = document.createElement('a');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        a.remove();
    }

    function goTo(selector) {
        const el = document.querySelector(selector);
        if (!el) return;
        if (window.smoothScrollTo) window.smoothScrollTo(el);
        else el.scrollIntoView({ behavior: 'smooth' });
    }

    function buildItems() {
        const pi = window.packetInspector;
        const rain = window.matrixRain;
        const cmds = [
            { group: 'Go to', label: 'Projects', keys: 'work portfolio', run: () => goTo('#projects') },
            { group: 'Go to', label: 'About me', keys: 'bio timeline', run: () => goTo('#about') },
            { group: 'Go to', label: 'Contact', keys: 'reach message', run: () => goTo('#contact') },
            { group: 'Go to', label: 'Back to top', keys: 'home hero start', run: () => goTo('#top') }
        ];

        if (pi) {
            pi.cards.forEach((card) => {
                const name = card.querySelector('h3')?.textContent.trim();
                cmds.push({
                    group: 'Projects',
                    label: name,
                    hint: 'Open packet',
                    keys: card.querySelector('.tags')?.textContent || '',
                    run: () => { pi.open(card); goTo('#' + card.id); }
                });
            });
        }

        cmds.push(
            { group: 'Links', label: 'Email', hint: 'berkeozbas003@gmail.com', keys: 'mail contact hire', run: () => { location.href = 'mailto:berkeozbas003@gmail.com'; } },
            { group: 'Links', label: 'GitHub', hint: 'github.com/berkeozbass', keys: 'code repos', run: () => openLink('https://github.com/berkeozbass') },
            { group: 'Links', label: 'LinkedIn', hint: 'Profile', keys: 'cv career', run: () => openLink('https://linkedin.com/in/berke-özbaş-782a69298/') },
            { group: 'Links', label: 'Startup website', hint: 'angoratech.me', keys: 'company', run: () => openLink('https://angoratech.me') },
            {
                group: 'Actions',
                label: 'Copy email address',
                keys: 'mail contact clipboard',
                run: () => {
                    if (!navigator.clipboard) return showToast('Copying is not available here');
                    navigator.clipboard.writeText('berkeozbas003@gmail.com').then(
                        () => showToast('Email address copied'),
                        () => showToast('Could not copy the address')
                    );
                }
            },
            {
                group: 'Actions',
                label: 'Copy page link',
                keys: 'share url clipboard',
                run: () => {
                    const url = location.href.split('#')[0];
                    if (!navigator.clipboard) return showToast('Copying is not available here');
                    navigator.clipboard.writeText(url).then(
                        () => showToast('Link copied'),
                        () => showToast('Could not copy the link')
                    );
                }
            }
        );

        if (pi) {
            cmds.push({
                group: 'Actions',
                label: pi.anyOpen() ? 'Close all packets' : 'Inspect all packets',
                keys: 'packet layers hex',
                run: () => { const open = !pi.anyOpen(); pi.setAll(open); if (open) goTo('#projects'); }
            });
        }
        if (rain) {
            cmds.push({
                group: 'Actions',
                label: rain.isRunning() ? 'Pause matrix rain' : 'Resume matrix rain',
                keys: 'background animation motion',
                run: () => showToast(rain.toggle() ? 'Matrix rain on' : 'Matrix rain paused')
            });
        }
        return cmds;
    }

    function render() {
        list.replaceChildren();
        let group = null;
        filtered.forEach((item, i) => {
            if (item.group !== group) {
                group = item.group;
                const head = document.createElement('li');
                head.className = 'palette-group';
                head.setAttribute('role', 'presentation');
                head.textContent = group;
                list.append(head);
            }
            const li = document.createElement('li');
            li.id = 'cmd-' + i;
            li.className = 'palette-item' + (i === active ? ' active' : '');
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', String(i === active));
            const label = document.createElement('span');
            label.textContent = item.label;
            li.append(label);
            if (item.hint) {
                const hint = document.createElement('span');
                hint.className = 'palette-hint';
                hint.textContent = item.hint;
                li.append(hint);
            }
            li.addEventListener('mousemove', () => { if (active !== i) { active = i; render(); } });
            li.addEventListener('click', () => runItem(item));
            list.append(li);
        });
        if (!filtered.length) {
            const empty = document.createElement('li');
            empty.className = 'palette-empty';
            empty.setAttribute('role', 'presentation');
            empty.textContent = 'No matching command';
            list.append(empty);
        }
        input.setAttribute('aria-activedescendant', filtered.length ? 'cmd-' + active : '');
        document.getElementById('cmd-' + active)?.scrollIntoView({ block: 'nearest' });
    }

    function filter() {
        const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
        filtered = items.filter((item) => {
            const hay = (item.group + ' ' + item.label + ' ' + (item.hint || '') + ' ' + item.keys).toLowerCase();
            return words.every((w) => hay.includes(w));
        });
        active = 0;
        render();
    }

    function open() {
        if (!root.hidden) return;
        lastFocus = document.activeElement;
        items = buildItems();
        input.value = '';
        root.hidden = false;
        if (site) site.inert = true;
        document.documentElement.classList.add('palette-open');
        filter();
        requestAnimationFrame(() => root.classList.add('show'));
        input.focus();
    }

    function close(restoreFocus = true) {
        if (root.hidden) return;
        root.classList.remove('show');
        root.hidden = true;
        if (site) site.inert = false;
        document.documentElement.classList.remove('palette-open');
        if (restoreFocus && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    function runItem(item) {
        close(false);
        item.run();
    }

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            root.hidden ? open() : close();
        }
    });

    input.addEventListener('input', filter);

    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (filtered.length) { active = (active + 1) % filtered.length; render(); }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (filtered.length) { active = (active - 1 + filtered.length) % filtered.length; render(); }
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filtered[active]) runItem(filtered[active]);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            close();
        } else if (e.key === 'Tab') {
            e.preventDefault(); // keep focus in the menu
        }
    });

    root.addEventListener('click', (e) => { if (e.target.hasAttribute('data-close')) close(); });
    if (openBtn) openBtn.addEventListener('click', open);
})();
