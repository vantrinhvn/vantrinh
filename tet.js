// GIAO DIỆN TẾT: đếm ngược, cánh hoa rơi, tranh Tết trên dây phơi ảnh
(() => {
    const TET = new Date(2027, 1, 6);           // Mùng 1 Tết Đinh Mùi (6/2/2027)
    const NAME = 'Tết Đinh Mùi';

    const isAlbum = !!document.getElementById('imageWrapper');
    document.body.classList.add(isAlbum ? 'tet-album' : 'tet-login');
    const theme = document.querySelector('meta[name="theme-color"]');
    if (theme) theme.content = '#C92A20';

    const now = new Date();
    const days = Math.round((TET - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    const full = days > 0 ? `Còn ${days} ngày nữa là ${NAME}` : days === 0 ? `Hôm nay mùng 1 ${NAME}` : 'Chúc mừng năm mới Đinh Mùi';
    const short = days > 0 ? `${days} ngày nữa Tết` : days === 0 ? 'Mùng 1 Tết' : 'Năm mới vui vẻ';
    window.TET_END = days > 0 ? 'Tết này gặp nhé' : 'Chúc mừng năm mới';

    if (isAlbum) {
        const chip = document.createElement('span');
        chip.className = 'tet-chip';
        chip.innerHTML = `<span class="full">${full}</span><span class="short">${short}</span>`;
        document.querySelector('.brand h1').after(chip);
    } else {
        const eyebrow = document.querySelector('.eyebrow');
        if (eyebrow) eyebrow.lastChild.textContent = ' ' + full;
        const foot = document.querySelector('.foot-note');
        if (foot) foot.textContent = 'chúc cả nhà năm mới bình an ♡';

        const ray = (cx, cy, r, c) => Array.from({ length: 12 }, (_, i) => {
            const a = i * Math.PI / 6, x = Math.cos(a), y = Math.sin(a);
            return `<path d="M${cx + x * r * .35} ${cy + y * r * .35}L${cx + x * r} ${cy + y * r}" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="${cx + x * r * 1.2}" cy="${cy + y * r * 1.2}" r="1.6" fill="${c}"/>`;
        }).join('');
        const petal = (r, c) => Array.from({ length: 5 }, (_, i) => `<path d="M0 0C${-r * .7} ${-r * .3} ${-r * .75} ${-r} 0 ${-r}C${r * .75} ${-r} ${r * .7} ${-r * .3} 0 0Z" fill="${c}" transform="rotate(${i * 72})"/>`).join('');
        const mai = (x, y, r) => `<g transform="translate(${x} ${y})">${petal(r, '#FFC71F')}<circle r="${r * .26}" fill="#D26A00"/></g>`;
        const wrap = (bg, body) => `<svg viewBox="0 0 100 106" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="106" fill="${bg}"/>${body}</svg>`;
        const art = {
            h1: ['đèn lồng', wrap('#FFE1A0', `<path d="M50 0V22M50 82V90" stroke="#9C1512" stroke-width="2"/><ellipse cx="50" cy="52" rx="31" ry="27" fill="#D8322A"/><g fill="none" stroke="#FFC93C" stroke-width="1.6"><ellipse cx="50" cy="52" rx="19" ry="27"/><ellipse cx="50" cy="52" rx="7" ry="27"/></g><rect x="37" y="21" width="26" height="6" rx="2" fill="#F0B429"/><rect x="37" y="77" width="26" height="6" rx="2" fill="#F0B429"/><path d="M44 84V101M50 84V104M56 84V101" stroke="#D8322A" stroke-width="2.4" stroke-linecap="round"/>`)],
            h2: ['bánh chưng', wrap('#FFD9C9', `<ellipse cx="50" cy="86" rx="42" ry="9" fill="#C0201B"/><path d="M16 76L50 90L84 76V84L50 98L16 84Z" fill="#2F6B34"/><path d="M16 22H84V78H16Z" fill="#4C9A48"/><path d="M16 22L50 50L84 22M16 78L50 50L84 78" stroke="#3B8139" stroke-width="2" fill="none"/><g stroke="#FFF0C2" stroke-width="3"><path d="M38 22V78M62 22V78M16 40H84M16 60H84"/></g><rect x="42" y="42" width="16" height="16" fill="#D8322A" transform="rotate(45 50 50)"/>`)],
            h3: ['lì xì', wrap('#FFE9B5', `<g transform="rotate(-8 50 55)"><rect x="24" y="14" width="52" height="80" rx="5" fill="#D8322A"/><path d="M24 19a5 5 0 0 1 5-5h42a5 5 0 0 1 5 5V30Q50 48 24 30Z" fill="#B71C1C"/><circle cx="50" cy="38" r="8" fill="#FFC93C"/><rect x="47" y="35" width="6" height="6" fill="#B71C1C"/>${mai(50, 70, 13)}</g>`)],
            h4: ['hoa mai', wrap('#C9302A', `<path d="M-4 100Q30 78 44 52T98 6" stroke="#5B3418" stroke-width="5" fill="none"/><path d="M40 60Q62 66 80 88" stroke="#5B3418" stroke-width="3" fill="none"/>${mai(42, 46, 24)}${mai(76, 24, 16)}${mai(72, 76, 18)}${mai(18, 84, 13)}`)],
            h5: ['giao thừa', wrap('#3A1240', `${ray(36, 38, 22, '#FFD56B')}${ray(72, 62, 16, '#FF8DB0')}${ray(74, 20, 9, '#FFF3C9')}<path d="M0 106V92H12V84H24V94H38V88H50V96H66V86H78V93H90V89H100V106Z" fill="#1E0824"/>`)]
        };
        for (const [k, [cap, svg]] of Object.entries(art)) {
            const h = document.querySelector('.hang.' + k);
            if (!h) continue;
            h.querySelector('.pic').innerHTML = svg;
            h.querySelector('.cap').textContent = cap;
        }
    }

    // Cánh đào, cánh mai rơi nhẹ
    const box = document.createElement('div');
    box.className = 'tet-petals';
    box.setAttribute('aria-hidden', 'true');
    const n = innerWidth < 700 ? 12 : 22;
    for (let i = 0; i < n; i++) {
        const p = document.createElement('i'), t = 9 + Math.random() * 9;
        const dao = Math.random() < 0.6;
        const v = { x: Math.random() * 100 + '%', s: 9 + Math.random() * 8 + 'px', t: t + 's', d: -Math.random() * t + 's', w: 20 + Math.random() * 50 + 'px', c1: dao ? '#FFD3E0' : '#FFE88A', c2: dao ? '#FF7FA8' : '#FFC21A' };
        for (const k in v) p.style.setProperty('--' + k, v[k]);
        box.appendChild(p);
    }
    document.body.appendChild(box);
})();
