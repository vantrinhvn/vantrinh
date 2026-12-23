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

    // --- CÁC LỚP CẢNH: xa -> gần ---
    const phone = innerWidth < 769;
    const add = (box, cls, css, depth) => {
        const d = document.createElement('div');
        d.className = cls + (depth !== undefined ? ' d3-layer' : '');
        d.style.cssText = css;
        if (depth !== undefined) d.dataset.depth = depth;
        box.appendChild(d);
        return d;
    };
    const scene = (cls) => { const d = document.createElement('div'); d.className = 'tet-scene ' + cls; d.setAttribute('aria-hidden', 'true'); return d; };
    const lantern = (box, css, depth, rope, far) => {
        const h = 150 + rope, id = 'tl' + rope;
        add(box, 'tet-lantern' + (far ? ' far' : ''), css, depth).innerHTML = `<svg viewBox="0 0 100 ${h}"><defs>
            <radialGradient id="${id}" cx=".42" cy=".42" r=".68"><stop offset="0" stop-color="#FFB347"/><stop offset=".32" stop-color="#F2452F"/><stop offset=".78" stop-color="#C41C18"/><stop offset="1" stop-color="#7E0C0C"/></radialGradient>
            <linearGradient id="${id}g"><stop offset="0" stop-color="#A86A0C"/><stop offset=".35" stop-color="#FFE08A"/><stop offset="1" stop-color="#B87710"/></linearGradient></defs>
            <path d="M50 0V${rope}" stroke="#E8B84A" stroke-width="1.6"/><g transform="translate(0 ${rope})">
            <ellipse cx="50" cy="48" rx="46" ry="37" fill="url(#${id})"/>
            <g fill="none" stroke="#FFCF63" stroke-opacity=".75" stroke-width="1.3"><ellipse cx="50" cy="48" rx="35" ry="37"/><ellipse cx="50" cy="48" rx="21" ry="37"/><ellipse cx="50" cy="48" rx="6" ry="37"/></g>
            <rect x="32" y="6" width="36" height="9" rx="3" fill="url(#${id}g)"/><rect x="32" y="81" width="36" height="9" rx="3" fill="url(#${id}g)"/>
            <g stroke="#E8362B" stroke-width="2.6" stroke-linecap="round"><path d="M38 90V126M44 90V136M50 90V142M56 90V136M62 90V126"/></g><circle cx="50" cy="95" r="5" fill="url(#${id}g)"/></g></svg>`;
    };
    const FLIP = 'transform:scaleX(-1);', UP = 'transform:scaleY(-1);', TURN = 'transform:scale(-1,-1);';

    if (isAlbum) {
        const view = document.querySelector('.image-viewer');
        const back = scene('back'), front = scene('front');
        add(back, 'tet-glow', 'left:10%;top:-10%;width:80%;height:100%', -14);
        add(back, 'tet-floor', '');
        if (phone) {
            add(back, 'tet-br dao', 'top:-3%;right:-5%;width:64%;' + FLIP, 10);
            add(back, 'tet-br mai', 'bottom:-2%;left:-5%;width:58%;' + UP, 14);
        } else {
            add(back, 'tet-br mai far', 'top:-4%;left:16%;width:34%;', -16);
            lantern(back, 'left:19%;--w:6.5%;--dl:-2s', -8, 60, true);
            lantern(back, 'left:4%;--w:11%', 16, 90);
            add(back, 'tet-br dao', 'top:-3%;right:-3%;width:44%;' + FLIP, 18);
            add(back, 'tet-br mai', 'bottom:-3%;left:-4%;width:36%;' + UP, 26);
        }
        add(back, 'tet-shade', '', 6);
        // Cành hoa sát mắt, hơi nhòe như chụp ống kính thật
        add(front, 'tet-br dao near', (phone ? 'bottom:-15%;right:-30%;width:66%;' : 'bottom:-19%;right:-13%;width:40%;') + TURN, 58);
        view.prepend(back);
        view.append(front);
        add(view, 'tet-frame', '');
    } else {
        const back = scene('back'), front = scene('front');
        add(back, 'tet-glow', 'left:0;right:0;top:4%;height:80%', -12);
        if (!phone) {
            add(back, 'tet-br mai far', 'top:-2%;left:24%;width:26%;', -18);
            add(back, 'tet-br dao far', 'top:-4%;right:22%;width:26%;' + FLIP, -14);
            lantern(back, 'left:22%;--w:64px;--dl:-2s', -6, 230, true);
            lantern(back, 'right:23%;--w:58px;--dl:-3s', -9, 270, true);
            lantern(back, 'left:8%;--w:120px', 20, 170);
            lantern(back, 'right:7%;--w:132px;--dl:-1.5s', 24, 140);
        }
        add(back, 'tet-br dao', `top:-10px;left:-14px;width:${phone ? 62 : 38}vw;max-width:560px`, 16);
        add(back, 'tet-br mai', `top:-10px;right:-14px;width:${phone ? 62 : 38}vw;max-width:560px;` + FLIP, 22);
        // Ba lớp sóng cắt giấy
        const sea = (r, c1, c2, line) => {
            const w = r * 2, ring = (cx, cy, f) => `<circle cx="${cx}" cy="${cy}" r="${r * .96}" fill="${f}"/><circle cx="${cx}" cy="${cy}" r="${r * .7}" fill="none"/><circle cx="${cx}" cy="${cy}" r="${r * .44}" fill="none"/>`;
            return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${r * 2}"><g stroke="${line}" stroke-width="${r / 24}">${ring(0, r, c1)}${ring(w, r, c1)}${ring(r, r * 1.5, c2)}</g></svg>`)}")`;
        };
        [[38, 62, '#8E1411', '#7C0F0D', '#C98F33', 6], [50, 26, '#B3221B', '#9A1814', '#E8B84A', 18], [66, -34, '#D8362B', '#BC261E', '#FFD56B', 38]].forEach(([r, b, c1, c2, l, d]) => {
            const k = phone ? 0.78 : 1;
            add(back, 'tet-sea', `height:${r * 2 * k}px;bottom:${(b - r * 0.55) * k}px;background-size:${r * 2 * k}px ${r * 2 * k}px;background-image:${sea(r, c1, c2, l)}`, d);
        });
        add(front, 'tet-br dao near', (phone ? 'bottom:-30px;right:-34%;width:70%;' : 'bottom:-70px;right:-7%;width:34%;') + TURN, 70);
        document.body.prepend(back);
        document.body.append(front);
    }

    // --- Cánh đào, cánh mai rơi: tấm xa nhỏ và mờ, tấm gần to và nhanh ---
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div');
    box.className = 'tet-petals';
    box.setAttribute('aria-hidden', 'true');
    const n = phone ? 13 : 24;
    for (let i = 0; i < n; i++) {
        const near = i < 3, far = !near && i % 2 === 0;
        const p = document.createElement('i'), t = near ? 6 + Math.random() * 3 : far ? 15 + Math.random() * 7 : 9 + Math.random() * 5;
        const dao = Math.random() < 0.6;
        const size = near ? 24 + Math.random() * 10 : far ? 6 + Math.random() * 3 : 11 + Math.random() * 6;
        const x = near ? (i % 2 ? Math.random() * 10 : 88 + Math.random() * 10) : Math.random() * 100; // tấm to chỉ rơi hai bên mép
        const v = { x: x + '%', s: size + 'px', t: t + 's', d: -Math.random() * t + 's', w: (near ? 24 : 20 + Math.random() * 50) + 'px', c1: dao ? '#FFD3E0' : '#FFE88A', c2: dao ? '#FF7FA8' : '#FFC21A' };
        for (const k in v) p.style.setProperty('--' + k, v[k]);
        if (near) p.style.filter = 'blur(2px)'; else if (far) p.style.opacity = 0.55;
        box.appendChild(p);
    }
    document.body.appendChild(box);
})();
