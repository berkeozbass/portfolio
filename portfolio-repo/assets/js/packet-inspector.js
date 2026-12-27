/* =========================================================================
   Packet Inspector
   Each project card can open like a dissected network packet. Every layer
   carries real project data: IPv4 = area, TCP = status, Payload = stack.
   Opens when the mouse rests on a card for a moment, or with the
   "Inspect packet" button (keyboard, touch), which keeps it open.
   ========================================================================= */
(function () {
    const cards = Array.from(document.querySelectorAll('.projects .card'));
    if (!cards.length) return;

    const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

    function row(proto, fields) {
        const li = document.createElement('li');
        const name = document.createElement('span');
        name.className = 'layer-name';
        name.textContent = proto;
        const value = document.createElement('span');
        value.className = 'layer-fields';
        value.textContent = fields;
        li.append(name, value);
        return li;
    }

    const HOVER_DELAY = 280; // ms the mouse has to rest on a card before it opens
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // A card is open when it was opened with the button (pinned)
    // or while the mouse rests on it (hovered).
    function render(card) {
        const pinned = card.dataset.pinned === 'true';
        card.classList.toggle('open', pinned || card.dataset.hovered === 'true');
        const btn = card.querySelector('.inspect-btn');
        if (btn) {
            btn.setAttribute('aria-expanded', String(pinned));
            btn.lastChild.textContent = pinned ? 'Close packet' : 'Inspect packet';
        }
    }

    function setOpen(card, open) {
        card.dataset.pinned = String(open);
        render(card);
    }

    cards.forEach((card) => {
        const title = card.querySelector('h3')?.textContent.trim() || 'Project';
        const area = card.querySelector('.card-area')?.textContent.trim() || '';
        const status = card.querySelector('.status')?.textContent.trim() || '';
        const tags = Array.from(card.querySelectorAll('.tags li')).map((li) => li.textContent.trim());

        if (!card.id) card.id = 'project-' + slug(title);

        const packet = document.createElement('div');
        packet.className = 'packet';
        packet.id = card.id + '-packet';
        packet.setAttribute('aria-label', 'Packet view of ' + title);

        const inner = document.createElement('div');
        inner.className = 'packet-inner';

        const list = document.createElement('ol');
        list.className = 'layers';
        list.append(
            row('IPv4', 'area: ' + area),
            row('TCP', 'status: ' + status),
            row('Payload', 'stack: ' + tags.join(' · '))
        );

        inner.append(list);
        packet.append(inner);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'inspect-btn';
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', packet.id);
        btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
        btn.append(document.createTextNode('Inspect packet'));
        btn.addEventListener('click', () => setOpen(card, card.dataset.pinned !== 'true'));

        if (canHover) {
            let timer = null;
            card.addEventListener('mouseenter', () => {
                clearTimeout(timer);
                timer = setTimeout(() => { card.dataset.hovered = 'true'; render(card); }, HOVER_DELAY);
            });
            card.addEventListener('mouseleave', () => {
                clearTimeout(timer);
                card.dataset.hovered = 'false';
                render(card);
            });
        }

        const top = card.querySelector('.card-top');
        top.after(packet);
        const tagList = card.querySelector('.tags');
        tagList.before(btn);
    });

    window.packetInspector = {
        open(card) { setOpen(card, true); },
        setAll(open) { cards.forEach((c) => setOpen(c, open)); },
        anyOpen() { return cards.some((c) => c.dataset.pinned === 'true'); },
        cards
    };
})();
