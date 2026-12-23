// CHUÔNG 3D: bấm nút hình chuông ở góc khung ảnh -> chuông thả xuống, xoay và đung đưa,
// giật dây "keng" một cái, rút lên khỏi màn hình rồi bật ra lời chúc.
//  - Chạm thẳng vào chuông để rung tiếp.
//  - Từ 1/12 đến 26/12 là kiểu Noel (bánh gừng, tuyết), ngày khác là kiểu Tết (dê con, hoa mai).
//  - Muốn bỏ: xóa dòng có chuong.js trong hinhanh.html.
(() => {
    const KIEU = 'auto';      // 'auto' | 'noel' | 'tet'
    const LOI_NOEL = ['Chúc mừng', 'Giáng sinh', 'Chúc bạn một mùa Noel an lành'];
    const LOI_TET = ['Chúc mừng', 'năm mới', 'Chúc bạn xuân Đinh Mùi an khang'];
    const AM_LUONG = 0.5;     // 0 = tắt tiếng, 1 = to nhất
    const GIAY = 1.75;        // chuông đung đưa bao lâu trước khi giật lên
    const GIAY_CHUC = 3.6;    // lời chúc ở lại bao lâu

    const tools = document.getElementById('viewerTools');
    const viewer = document.querySelector('.image-viewer');
    if (!tools || !viewer) return;

    const now = new Date();
    const noel = KIEU === 'noel' || (KIEU === 'auto' && now.getMonth() === 11 && now.getDate() <= 26);
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => t * t * (3 - 2 * t);

    // ==================== Nút bấm, lời chúc ====================
    const css = document.createElement('style');
    css.textContent = `
        .chuong { position: fixed; inset: 0; z-index: 60; overflow: hidden; pointer-events: none; visibility: hidden; }
        .chuong.on { visibility: visible; }
        .chuong canvas { position: absolute; left: 0; top: 0; }
        .chuong .bong { position: absolute; left: -150px; top: -70px; width: 300px; height: 300px; background: radial-gradient(closest-side, rgba(45, 0, 0, 0.42), transparent); will-change: transform; }
        .chuong .cham { position: absolute; left: -76px; top: -80px; width: 152px; height: 230px; border-radius: 40%; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; will-change: transform; }
        .chuong.on .cham { pointer-events: auto; }
        .chuong .loi { position: absolute; transform: translate(-50%, -50%); text-align: center; perspective: 700px; visibility: hidden; font-family: 'Dancing Script', 'Segoe Script', cursive; font-weight: 700; line-height: 1.08; color: #FFE9A8; white-space: nowrap; }
        .chuong .loi::before { content: ""; position: absolute; inset: -45% -14%; z-index: -1; background: radial-gradient(closest-side, rgba(60, 0, 0, 0.78), rgba(60, 0, 0, 0.5) 55%, transparent); opacity: 0; }
        .chuong .loi b { display: block; font-weight: 700; opacity: 0;
            text-shadow: 0 -1px 0 #FFFBEA, 0 1px 0 #F2C14E, 0 2px 0 #E0A126, 0 3px 0 #C4801A, 0 4px 0 #A5610F, 0 5px 0 #7E4606, 0 9px 12px rgba(40, 0, 0, 0.65); }
        .chuong .loi span { display: block; margin-top: 0.75em; font: 600 0.29em/1.4 'Be Vietnam Pro', system-ui, sans-serif; color: #fff; opacity: 0; text-shadow: 0 1px 5px rgba(50, 0, 0, 0.9); }
        .chuong .loi.ra { visibility: visible; }
        .chuong .loi.ra::before { animation: chuc-mo 0.4s ease-out both; }
        .chuong .loi.ra b { animation: chuc-bat 0.85s linear both; }
        .chuong .loi.ra b + b { animation-delay: 0.14s; }
        .chuong .loi.ra span { animation: chuc-mo 0.5s ease-out 0.62s both; }
        .chuong .loi.ra.di { opacity: 0; scale: 0.94; transition: opacity 0.45s ease-in, scale 0.45s ease-in; }
        @keyframes chuc-mo { from { opacity: 0; } to { opacity: 1; } }
        @keyframes chuc-bat {
            0%   { opacity: 0; transform: translateY(60%) rotateX(-85deg) scale(0.2); }
            22%  { opacity: 1; transform: translateY(-9%) rotateX(20deg) scale(1.16); }
            42%  { transform: translateY(4%) rotateX(-9deg) scale(0.955); }
            62%  { transform: translateY(-1.5%) rotateX(4deg) scale(1.025); }
            81%  { transform: translateY(0.5%) rotateX(-1deg) scale(0.994); }
            100% { opacity: 1; transform: none; }
        }
        #bellBtn svg { transform-origin: 50% 12%; }
        #bellBtn.moi svg { animation: chuong-lac 1.1s ease-in-out 2.5s 2; }
        #bellBtn.on { background: #FFD56B; color: #7E0E0E; }
        #bellBtn.on svg { animation: chuong-lac 1s ease-in-out infinite; }
        @keyframes chuong-lac { 0%, 100% { rotate: 0deg; } 20% { rotate: 15deg; } 45% { rotate: -12deg; } 70% { rotate: 7deg; } 88% { rotate: -3deg; } }
        @media (max-width: 480px) { body.is-full .kn-open { font-size: 0; gap: 0; padding: 0 9px; } }
        @media (prefers-reduced-motion: reduce) {
            #bellBtn.moi svg, #bellBtn.on svg { animation: none; }
            .chuong .loi.ra b { animation: chuc-mo 0.5s ease-out both; }
        }`;
    document.head.appendChild(css);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'bellBtn';
    btn.className = 'tool-btn moi';
    btn.title = 'Rung chuông';
    btn.setAttribute('aria-label', 'Rung chuông');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v1.500M6 16.500c1.200-1.300 1.500-2.900 1.500-5.800a4.500 4.500 0 0 1 9 0c0 2.900.3 4.500 1.500 5.800zM10.200 20a2 2 0 0 0 3.600 0"/></svg>';
    tools.insertBefore(btn, document.getElementById('fullBtn'));

    const box = document.createElement('div');
    box.className = 'chuong';
    box.innerHTML = '<div class="bong"></div><canvas class="c3"></canvas><canvas class="c2"></canvas><div class="loi" role="status"></div><div class="cham"></div>';
    document.body.appendChild(box);
    const $ = (s) => box.querySelector(s), cv = $('.c2'), g = cv.getContext('2d'), cham = $('.cham'), bong = $('.bong'), loi = $('.loi');

    // ==================== 3D: ma trận và dựng khối ====================
    // Trục giống màn hình: x sang phải, y xuống dưới, z ra phía người xem.
    const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
    const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const Tr = (x, y, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
    const Sc = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
    const Rx = (t) => [1, 0, 0, 0, 0, cos(t), sin(t), 0, 0, -sin(t), cos(t), 0, 0, 0, 0, 1];
    const Ry = (t) => [cos(t), 0, -sin(t), 0, 0, 1, 0, 0, sin(t), 0, cos(t), 0, 0, 0, 0, 1];
    const Rz = (t) => [cos(t), sin(t), 0, 0, -sin(t), cos(t), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const M = (...m) => m.reduce(mul);
    const hx = (h, m = 0, k = 1) => [1, 3, 5].map(i => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2) * k).concat(m);
    const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

    let vb, ib, cm;                                         // khối đang dựng
    function part(fn) { vb = []; ib = []; cm = I; fn(); return { v: new Float32Array(vb), i: new Uint16Array(ib) }; }
    function at(m, fn) { const old = cm; cm = mul(cm, m); fn(); cm = old; }
    // Mặt cong bất kỳ f(u,v) -> điểm; pháp tuyến tính bằng sai phân
    function surf(nu, nv, f, col) {
        const base = vb.length / 10, e = 1e-3, m = cm;
        const tp = (p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
        const F = (u, v) => tp(f(u, v));
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
            const u = i / nu, v = j / nv, p = F(u, v), U = clamp(u, .004, .996), Y = clamp(v, .004, .996);
            const a = F(U - e, Y), b = F(U + e, Y), c = F(U, Y - e), d = F(U, Y + e);
            const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = d[0] - c[0], y2 = d[1] - c[1], z2 = d[2] - c[2];
            const nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2, l = Math.hypot(nx, ny, nz) || 1;
            vb.push(p[0], p[1], p[2], nx / l, ny / l, nz / l, ...(typeof col === 'function' ? col(u, v) : col));
        }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + nu + 1; ib.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    const ball = (x, y, z, rx, ry, rz, col, n = 18, bump = 0) => surf(n, n * .7 | 0, (u, v) => { const t = u * TAU, p = v * PI, k = 1 + bump * sin(t * 5) * sin(p * 6) * sin(p); return [x + rx * k * cos(t) * sin(p), y - ry * k * cos(p), z + rz * k * sin(t) * sin(p)]; }, col);
    const cat = (P, t) => {                                 // đường cong trơn qua các điểm
        const n = P.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, x | 0), f = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
        return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
    };
    const lathe = (P, nu, nv, col, rib = 0, ribs = 0, dz = 1) => surf(nu, nv, (u, v) => { const [r, y] = cat(P, v), t = u * TAU, k = 1 + rib * cos(t * ribs); return [r * k * cos(t), y, r * k * sin(t) * dz]; }, col);
    function tube(P, r, col, nu = 20, nv = 10, cap = .12, flat = 1) {
        surf(nu, nv, (u, v) => {
            const p = cat(P, u), q = cat(P, u - .01), s = cat(P, u + .01), tx = s[0] - q[0], ty = s[1] - q[1], l = Math.hypot(tx, ty) || 1;
            const d = Math.max(0, Math.abs(u * 2 - 1) - (1 - cap * 2)) / (cap * 2), R = (typeof r === 'function' ? r(u) : r) * Math.sqrt(Math.max(0, 1 - d * d)), t = v * TAU;
            return [p[0] - ty / l * cos(t) * R, p[1] + tx / l * cos(t) * R, (p[2] || 0) + sin(t) * R * flat];
        }, col);
    }

    // ==================== 3D: các bộ phận ====================
    const VANG = [1, .47, .085, 1], DO = hx('#D3221C', .22), KEM = hx('#FFF4E2'), DEN_ = hx('#2A1206');
    const DA = noel ? hx('#C97830') : hx('#FFF3E0'), DAM = noel ? hx('#A9581E') : hx('#F1DCBC');
    const KHAN = noel ? DO : hx('#FFBE2E', .15), VAY = noel ? KEM : hx('#7A4A2C');
    function build() {
        const O = {};
        O.bell = part(() => {
            const P = [[.1, 16], [11, 17], [22, 21.500], [32, 31], [37.500, 45], [40, 60], [42, 73], [43, 78], [46.500, 80], [46.500, 84], [44.500, 86.500], [46, 91], [48.500, 98], [52.500, 106], [59, 114.500], [66.500, 120], [69, 124], [66, 127], [60, 124], [53, 115], [46, 103], [42, 90], [39, 74], [36, 55], [28, 38], [14, 29], [.1, 27]];
            lathe(P, 72, 120, (u, v) => {
                const inn = clamp((v - .64) / .1, 0, 1), y = cat(P, v)[1], k = (1 - .5 * clamp((44 - y) / 26, 0, 1)) * (1 - inn * (.55 + .3 * clamp((v - .7) / .2, 0, 1)));
                return [VANG[0] * k, VANG[1] * k * (1 - inn * .25), VANG[2] * k * (1 - inn * .4), 1];
            });
            for (let i = 0; i < 26; i++) { const t = i / 26 * TAU; ball(48.500 * cos(t), 94.500, 48.500 * sin(t), 3, 3, 3, VANG, 9); }
            surf(26, 10, (u, v) => { const t = u * TAU, p = v * TAU, r = 8.5 + 3 * cos(p); return [r * cos(t), 8 + r * sin(t), 3 * sin(p)]; }, VANG);
        });
        O.tongue = part(() => { tube([[0, 0, 0], [0, 40, 0], [0, 82, 0]], 2.6, [.5, .27, .07, 1], 4, 8); ball(0, 90, 0, 14.5, 14.5, 14.5, VANG, 26); });
        const leaf = (r, s, z, c1, c2) => at(M(Rz(r), Sc(s), Tr(0, 0, z)), () => surf(56, 10, (u, v) => {
            const k = v * 2 - 1, tri = 1 - Math.abs(((u * 3.4 + .1) % 1) * 2 - 1), w = 17 * Math.pow(sin(PI * clamp(u * .985 + .008, 0, 1)), .62) * (.5 + .5 * tri * tri);
            return [58 * u + Math.abs(k) * 3 * tri, k * w - 5 * sin(u * 2.6), Math.abs(k) * 5.5 * (.4 + tri * .6) - 13 * u * u + 2];
        }, (u, v) => { const k = Math.abs(v * 2 - 1); return k < .06 ? hx('#9AD27C') : mixc(c1, c2, k * .55 + u * .35); }));
        const mai = (x, y, z, r, rot) => at(M(Tr(x, y, z), Rx(-.25), Ry(x > 34 ? .4 : .15), Rz(rot)), () => {
            for (let i = 0; i < 5; i++) at(M(Rz(i * TAU / 5), Tr(0, -r * .56, 0), Rx(.38)), () => surf(16, 8, (u, v) => { const t = u * TAU, q = v; return [r * .47 * q * cos(t), r * .52 * q * sin(t), q * q * 3.4 - q * 1.2]; }, (u, v) => mixc(hx('#F08A00'), hx('#FFBE0A'), Math.min(1, v * 1.5))));
            ball(0, 0, 1.5, r * .15, r * .15, 2.4, hx('#C4520A'), 10);
            for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; ball(cos(t) * r * .3, sin(t) * r * .3, 4.5, 1.5, 1.5, 1.5, hx('#B4470A'), 7); }
        });
        O.side = part(() => {
            if (noel) { leaf(-.5, .82, -9, hx('#3FA45C'), hx('#0E5230')); leaf(.22, 1.08, 0, hx('#2F9550'), hx('#0B4A2A')); }
            else { mai(21, -22, -6, 16, .2); mai(45, 5, 0, 24, -.3); }
        });
        O.loop = part(() => surf(44, 14, (u, v) => {
            const k = v * 2 - 1, s = sin(PI * u), h = 4.5 + 12 * Math.pow(s, .8);
            return [55 * Math.pow(s, .8), -8 * s + 7 * s * s * s + k * h, (12 + 6 * (1 - k * k)) * sin(TAU * u) - 9 * s];
        }, (u) => mixc(DO, hx('#6E0B0B', .1), u > .5 ? .75 : .25 * Math.pow(1 - sin(PI * u), 2))));
        O.tail = part(() => surf(30, 10, (u, v) => {
            const k = v * 2 - 1, w = 4.5 + 7 * u, n = clamp((u - .7) / .3, 0, 1);
            return [3 + 27 * u + k * w * .95, 52 * u + k * w * .3 - (1 - Math.abs(k)) * 11 * n, 5 + 11 * u + 4.5 * sin(u * 7) + 2 * k * k];
        }, (u) => mixc(hx('#8E1210', .15), DO, clamp(u * 2.2, 0, 1))));
        O.knot = part(() => {
            if (noel) for (const [x, y, z, r] of [[-8, 7, 5, 7.6], [7.5, 8, 6, 7.4], [0, -4, 7, 7.9]]) { ball(x, y, z, r, r, r, hx('#E8231C'), 20); ball(x - .5, y + .3, z + r * .97, 1.1, 1.1, .6, DEN_, 7); }
            else ball(0, 0, 4, 10, 10.500, 8, DO, 18, .05);
        });
        // --- nhân vật ---
        const HZ = (x, y) => 13.5 * Math.sqrt(Math.max(0, 1 - (x / 18.5) ** 2 - ((y + 15) / 18.5) ** 2));
        O.torso = part(() => {
            if (noel) {
                ball(0, 4, 0, 13.5, 19, 9, DA, 26);
                ball(0, 1, 9, 2.7, 2.7, 1.8, hx('#E0261E'), 12); ball(0, 10.500, 8.600, 2.7, 2.7, 1.8, hx('#1F9A50'), 12);
                tube(Array.from({ length: 13 }, (_, i) => { const x = -9 + i * 1.5; return [x, 17 + (i % 2 ? 1.7 : -1.7), 9 * Math.sqrt(Math.max(0, 1 - (x / 13.5) ** 2 - (13 / 19) ** 2)) + .5]; }), 1.1, KEM, 40, 7);
            } else {
                ball(0, 5, 0, 13, 18.5, 9.5, DA, 22);
                surf(30, 14, (u, v) => { const t = u * TAU, y = -11 + v * 26, r = Math.sqrt(1 - ((y - 5) / 21) ** 2); return [14.6 * r * cos(t), y, 11 * r * sin(t)]; }, DO);
                for (const y of [-2, 5.5, 13]) ball(0, y, 11.2 * Math.sqrt(1 - ((y - 5) / 21) ** 2), 2.1, 2.1, 1.5, VANG, 10);
            }
        });
        O.head = part(() => {
            ball(0, -15, 0, 18.5, 18.5, 13.5, DA, 34);
            for (const s of [-1, 1]) {
                ball(s * 6.8, -17, HZ(6.8, -17) - .4, 2.6, 3.4, 1.5, DEN_, 14);
                ball(s * 6.8 - .9, -18.4, HZ(6.8, -17) + 1, .95, .95, .6, hx('#FFFFFF'), 8);
                ball(s * 12, -10.500, HZ(12, -10.5) - .5, 3, 2.3, 1.1, hx('#F2705E'), 12);
            }
            if (noel) {
                tube([-1, -.5, 0, .5, 1].map(k => { const x = k * 6.5, y = -6 - 3.4 * k * k; return [x, y, HZ(x, y) + .3]; }), 1.15, KEM, 16, 7);
                const LEN = hx('#1F8A4A'), DAY = hx('#0F6535');
                surf(64, 16, (u, v) => { const t = u * TAU, p = v * PI / 2, k = 1 + .035 * cos(t * 18); return [20 * k * cos(t) * Math.sin(p), -23 - 20 * k * cos(p), 15.5 * k * sin(t) * Math.sin(p)]; }, (u) => mixc(DAY, LEN, .5 + .5 * cos(u * TAU * 18)));
                surf(64, 10, (u, v) => { const t = u * TAU, p = v * TAU, k = 4.4 * (1 + .1 * cos(t * 26)); return [(19.5 + k * cos(p) * .8) * cos(t), -23.5 + k * sin(p), (15 + k * cos(p) * .8) * sin(t)]; }, KEM);
                ball(0, -45, 0, 7, 7, 7, KEM, 22, .16);
            } else {
                ball(0, -7, 8.5, 9.5, 7, 7, hx('#FFE0CC'), 20); ball(0, -9.8, 15.2, 2.5, 1.7, 1.4, hx('#A8503F'), 10);
                tube([[-3.4, -5.6, 15.2], [0, -4, 15.6], [3.4, -5.6, 15.2]], .7, hx('#8A4A3A'), 10, 6);
                for (const [x, y, z, r] of [[0, -33, 3, 8.5], [-9, -30, 3, 7], [9, -30, 3, 7], [-5, -31, 9, 6], [5, -31, 9, 6], [0, -29, -7, 9]]) ball(x, y, z, r, r, r, hx('#FFFDF8'), 14, .1);
                for (const s of [-1, 1]) {
                    at(M(Tr(s * 17, -17, 0), Rz(s * .35)), () => { ball(s * 8, 0, 0, 10.500, 5.600, 3, DA, 14); ball(s * 8.500, .4, 2, 7.500, 3.400, 1.800, hx('#F2A79C'), 12); });
                    const sp = Array.from({ length: 15 }, (_, i) => { const t = i / 14 * 4.9, r = 10.5 * (1 - i / 14 * .62); return [s * (17.5 - r * cos(t) * 1.0), -36 - r * sin(t), 1 + i * .5]; });
                    tube(sp, (u) => (4.6 - 3 * u) * (1 + .09 * cos(u * 62)), hx('#D9952E', .35), 60, 10, .05);
                }
            }
        });
        const limb = (P, r) => tube(P, (u) => r * (noel && u > .66 && u < .75 ? 1.13 : 1), (u) => noel ? (u > .66 && u < .75 ? KEM : DA) : (u > .72 ? VAY : DA), 30, 12, .2, .92);
        O.grab = part(() => limb([[0, 0, 3], [-10, -5, 10], [-19, -5, 11], [-27, -1, 5]], 5.2));
        O.arm = part(() => limb([[0, 0, 2], [10, 1, 5], [18, -5, 6], [22, -15, 6]], 5.2));
        O.leg = part(() => limb([[0, 0, 0], [2, 9, 3], [5, 17, 5], [9, 23, 8]], 6));
        O.collar = part(() => surf(40, 10, (u, v) => { const t = u * TAU, p = v * TAU, k = 4.3; return [(12 + k * cos(p)) * cos(t), k * .95 * sin(p), (9 + k * cos(p)) * sin(t)]; }, KHAN));
        O.scarf = part(() => surf(24, 8, (u, v) => { const k = v * 2 - 1; return [3 + 13 * u + k * 5.4, 34 * u - k * 2, 7 + 3 * sin(u * 6) - 1.6 * k * k]; }, (u) => ((u * 5.2) % 1 > .62 ? (noel ? KEM : DO) : KHAN)));
        return O;
    }

    // ==================== 3D: WebGL ====================
    const VS = `attribute vec3 p,n;attribute vec4 c;uniform mat4 M;uniform vec4 V;uniform float D;varying vec3 w,N,q;varying vec4 k;
        void main(){vec4 a=M*vec4(p,1.);w=a.xyz;N=(M*vec4(n,0.)).xyz;q=p;k=c;float z=(D-a.z)/D;gl_Position=vec4((a.x-V.x)/V.z,-(a.y-V.y)/V.w,-a.z/900.*z,z);}`;
    const FS = `precision highp float;varying vec3 w,N,q;varying vec4 k;uniform vec4 V;uniform float D,K;uniform vec3 c0,c1,c2;
        // phòng chụp ảo: trần sáng, đèn hộp bên trái, dải đèn bên phải, nền đỏ ấm
        vec3 env(vec3 r,float o){float u=-r.y,e=.025+o*.55;
            vec3 c=mix(vec3(.17,.045,.03),vec3(.6,.33,.17),smoothstep(-1.,.05,u));c=mix(c,vec3(1.,.88,.72),smoothstep(-.05,.95,u));
            c*=1.-.62*(1.-o)*exp(-pow((u+.13)/(.13+o*.4),2.));
            c+=vec3(3.4,3.1,2.7)*smoothstep(.8-e,.86+e,dot(r,normalize(vec3(-.62,-.5,.6))))*(1.-o*.5);
            c+=vec3(1.7,1.25,.8)*smoothstep(.62-e,.72+e,r.x)*(1.-smoothstep(.84-e,.92+e,r.x))*(1.-smoothstep(.45,.75+e,abs(u)));
            return c;}
        float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
        float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
            return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
        void main(){vec3 n=normalize(N),v=normalize(vec3(V.x,V.y,D)-w),b=k.rgb;float m=k.a;if(dot(n,v)<0.)n=-n;
            if(K>.5&&K<1.5){float s=k.y+k.x,f=fract(s*3.),i=mod(floor(s*3.),3.);b=i<.5?c0:i<1.5?c1:c2;float d=abs(f-.5)*2.;b*=1.-.62*pow(d,4.);n=normalize(n+vec3(0.,(f-.5)*.9,0.));m=0.;}
            if(K>1.5){float t=ns(q*.55)*.6+ns(q*1.7)*.4;b*=.84+.32*t;n=normalize(n+(vec3(ns(q*1.3),ns(q*1.3+9.),ns(q*1.3+17.))-.5)*.16);}
            vec3 r=reflect(-v,n),L=normalize(vec3(-.5,-.65,.62));float F=pow(1.-max(dot(n,v),0.),4.);
            float df=max(0.,(dot(n,L)+.25)/1.25),hm=.5-.5*n.y;
            vec3 a=b*(mix(vec3(.3,.12,.09),vec3(.78,.74,.72),hm)+df*vec3(1.25,1.14,1.));
            a+=env(r,.45)*(.035+.32*F)+vec3(1.,.95,.88)*pow(max(dot(r,L),0.),26.)*.32;
            vec3 g=mix(b,vec3(1.,.9,.68),F*.7)*env(r,.06)*.86+b*df*.1;
            vec3 o=mix(a,g,m);o=o*(2.51*o+.03)/(o*(2.43*o+.59)+.14);
            gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(1./2.2)),1.);}`;
    let gl = null, U = {}, parts = null, ropeV = null, cw3 = 0, cx3 = 0;
    const RN = 72, RS = 12, ropeA = new Float32Array((RN + 1) * (RS + 1) * 10);
    function init3d() {
        if (gl) return;
        let c = $('.c3');
        const fresh = c.cloneNode(); c.replaceWith(fresh); c = fresh;
        const G = c.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
        if (!G) return;
        c.addEventListener('webglcontextlost', () => { gl = null; });
        const pr = G.createProgram();
        for (const [t, s] of [[G.VERTEX_SHADER, VS], [G.FRAGMENT_SHADER, FS]]) {
            const o = G.createShader(t); G.shaderSource(o, s); G.compileShader(o);
            if (!G.getShaderParameter(o, G.COMPILE_STATUS)) { console.warn('chuong:', G.getShaderInfoLog(o)); return; }
            G.attachShader(pr, o);
        }
        ['p', 'n', 'c'].forEach((n, i) => { G.bindAttribLocation(pr, i, n); G.enableVertexAttribArray(i); });
        G.linkProgram(pr);
        if (!G.getProgramParameter(pr, G.LINK_STATUS)) return;
        G.useProgram(pr);
        for (const n of ['M', 'V', 'D', 'K', 'c0', 'c1', 'c2']) U[n] = G.getUniformLocation(pr, n);
        const R = noel ? [KEM, hx('#DB241C'), hx('#1D8747')] : [hx('#FFC63A'), hx('#CF1F19'), hx('#CF1F19')];
        R.forEach((c, i) => G.uniform3fv(U['c' + i], c.slice(0, 3)));
        G.enable(G.DEPTH_TEST);
        G.clearColor(0, 0, 0, 0);
        const up = (o) => { o.vb = G.createBuffer(); G.bindBuffer(G.ARRAY_BUFFER, o.vb); G.bufferData(G.ARRAY_BUFFER, o.v, G.STATIC_DRAW); o.ib = G.createBuffer(); G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, o.ib); G.bufferData(G.ELEMENT_ARRAY_BUFFER, o.i, G.STATIC_DRAW); o.n = o.i.length; };
        if (!parts) parts = build();
        for (const k in parts) up(parts[k]);
        const ri = [];
        for (let j = 0; j < RN; j++) for (let i = 0; i < RS; i++) { const a = j * (RS + 1) + i, b = a + RS + 1; ri.push(a, a + 1, b, b, a + 1, b + 1); }
        ropeV = { v: ropeA, i: new Uint16Array(ri) };
        up(ropeV);
        gl = G;
    }
    function draw3(o, m, kind = 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, o.vb);
        if (o === ropeV) gl.bufferData(gl.ARRAY_BUFFER, ropeA, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12);
        gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 40, 24);
        gl.uniformMatrix4fv(U.M, false, m);
        gl.uniform1f(U.K, kind);
        gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_SHORT, 0);
    }

    // ==================== Âm thanh ====================
    let ac = null, ding = null, gio = null, out = null, lastHit = 0;
    function sound() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC || !AM_LUONG) return;
        if (!ac) {
            ac = new AC();
            const sr = ac.sampleRate, n = Math.floor(sr * 1.8), f0 = 1500;
            ding = ac.createBuffer(1, n, sr);
            const a = ding.getChannelData(0);
            // [tỉ lệ cao độ, độ to, thời gian tắt dần]
            for (const [r, v, t] of [[.5, .1, .5], [1, .34, .5], [1.004, .16, .48], [2, .5, .42], [2.006, .2, .4], [2.74, .1, .2], [4.2, .16, .2], [4.3, .12, .17], [5.6, .05, .07]]) {
                const w = TAU * f0 * r / sr, k = Math.exp(-1 / (t * sr));
                for (let i = 0, e = v; i < n; i++, e *= k) a[i] += e * sin(w * i);
            }
            const fin = sr * .3, atk = sr * .002;
            for (let i = 0; i < n; i++) a[i] *= .5 * Math.min(1, i / atk) * Math.min(1, (n - i) / fin);
            gio = ac.createBuffer(1, sr * .5, sr);              // tiếng "vút" khi giật dây
            const b = gio.getChannelData(0);
            for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
            out = ac.createDynamicsCompressor();
            const vol = ac.createGain();
            vol.gain.value = AM_LUONG;
            out.connect(vol).connect(ac.destination);
        }
        if (ac.state !== 'running') ac.resume();
    }
    function ting(power, rate = 1, delay = 0) {
        if (!ac) return;
        const s = ac.createBufferSource(), v = ac.createGain();
        s.buffer = ding; s.playbackRate.value = rate; v.gain.value = power;
        s.connect(v).connect(out); s.start(ac.currentTime + delay);
    }
    function hit(power, rate = 1) {
        const t = performance.now();
        if (t - lastHit < 100) return;
        lastHit = t;
        ting(power, rate);
        if (power > .7 && navigator.vibrate) navigator.vibrate(12);
    }
    function vut(power, from, to, sec) {
        if (!ac) return;
        const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime;
        s.buffer = gio; f.type = 'bandpass'; f.Q.value = 1.4;
        f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + sec);
        v.gain.setValueAtTime(.001, t); v.gain.exponentialRampToValueAtTime(power, t + sec * .4); v.gain.exponentialRampToValueAtTime(.001, t + sec);
        s.connect(f).connect(v).connect(out); s.start(t, 0, sec);
    }

    // ==================== Tuyết / hoa, sao lấp lánh, dây đèn (vẽ phẳng) ====================
    const mai2 = (r) => `${[0, 72, 144, 216, 288].map(a => `<path d="M0 0C${-r * .72} ${-r * .3} ${-r * .74} ${-r} 0 ${-r}C${r * .74} ${-r} ${r * .72} ${-r * .3} 0 0Z" fill="#FFD02E" stroke="#E59A08" stroke-width=".8" transform="rotate(${a})"/>`).join('')}<circle r="${r * .2}" fill="#C4520A"/>`;
    const ART = {
        big: [-26, -26, 52, 52, noel
            ? `<g fill="none" stroke-linecap="round">${['stroke="#3E86C4" stroke-width="6.500"', 'stroke="#EAF7FF" stroke-width="3.600"'].map(s => `<g ${s}>${[0, 60, 120, 180, 240, 300].map(a => `<path d="M0 0V-21M0 -12L-6 -18M0 -12L6 -18M0 -6L-4 -10M0 -6L4 -10" transform="rotate(${a})"/>`).join('')}</g>`).join('')}</g>` : mai2(22)],
        mid: [-16, -20, 32, 40, noel
            ? '<path d="M-2.500 10H2.500V17H-2.500Z" fill="#8A4F1C"/><path d="M0 -15L8 -4H4L11 5H6L13 12H-13L-6 5H-11L-4 -4H-8Z" fill="#2E9454" stroke="#14613A" stroke-width="1"/><circle cx="-3" cy="6" r="1.700" fill="#FFD56B"/><circle cx="4" cy="8" r="1.700" fill="#F0453A"/><circle cx="1" cy="-3" r="1.700" fill="#fff"/><circle cy="-15.500" r="2.600" fill="#FFD02E"/>'
            : '<rect x="-9" y="-13" width="18" height="26" rx="2.500" fill="#D8322A" stroke="#8E1411" stroke-width="1"/><path d="M-9 -10.500a2.500 2.500 0 0 1 2.500 -2.500H6.500a2.500 2.500 0 0 1 2.500 2.500V-6Q0 1 -9 -6Z" fill="#B71C1C"/><circle cy="-2" r="4" fill="#FFC93C"/>']
    };
    const img = {}, spr = {};
    for (const k in ART) { const [x, y, w, h, b] = ART[k]; img[k] = new Image(); img[k].src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 4}" height="${h * 4}" viewBox="${x} ${y} ${w} ${h}">${b}</svg>`); }
    function put(n, x, y, r, s) {
        const [ox, oy, w, h] = ART[n];
        if (!spr[n]) { if (!img[n].complete) return; const c = spr[n] = document.createElement('canvas'); c.width = w * 3; c.height = h * 3; c.getContext('2d').drawImage(img[n], 0, 0, c.width, c.height); }
        g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.drawImage(spr[n], ox, oy, w, h); g.restore();
    }
    const INK = noel ? ['#F0453A', '#35B56A', '#FFFFFF', '#FFD56B', '#8FD0F5'] : ['#FFD56B', '#FF8FB0', '#FFC71F', '#FFF3D0', '#F0483A'];
    let bits = [], stars = [], W = 0, H = 0, S = 1, V = null, ax = 0, hang = 0, lights = 0;
    function star4(x, y, s, al) {
        if (s < .4 || al <= 0) return;
        g.save(); g.translate(x, y); g.globalAlpha = al;
        g.beginPath(); g.moveTo(0, -s);
        for (let i = 0; i < 4; i++) { const a = i * PI / 2; g.quadraticCurveTo(sin(a + PI / 4) * s * .16, -cos(a + PI / 4) * s * .16, sin(a + PI / 2) * s, -cos(a + PI / 2) * s); }
        g.lineWidth = 2; g.strokeStyle = 'rgba(150,90,0,.35)'; g.stroke(); g.fillStyle = '#FFF6D2'; g.fill();
        g.restore();
    }
    function burst() {
        lights = .001;
        const n = Math.round(clamp(V.width / 8, 44, 84)), cy = V.top + V.height * .45;
        for (let i = 0; i < n; i++) {
            const kind = i < 5 ? 'big' : i < 9 ? 'mid' : ['cham', 'cham', 'sao', 'xoan', noel ? 'cham' : 'canh'][i % 5], mid = i % 2 === 0;
            const q = Math.random() * TAU, v = 220 + Math.random() * 420 * Math.min(1.4, V.width / 420);
            bits.push({
                k: kind, c: INK[i % INK.length], r: Math.random() * TAU, p: Math.random() * TAU, w: (Math.random() - .5) * (kind === 'big' ? 1.6 : 4),
                s: kind === 'big' ? .6 + Math.random() * .6 : kind === 'mid' ? .7 + Math.random() * .4 : 2 + Math.random() * 3.5,
                x: mid ? ax + cos(q) * 30 : V.left + V.width * Math.random(), y: mid ? cy + sin(q) * 16 : V.top - 10 + Math.random() * V.height * .15,
                vx: mid ? cos(q) * v : (Math.random() - .5) * 70, vy: mid ? sin(q) * v * .8 - 130 : -90 - Math.random() * 110,
                g: kind === 'big' ? 250 : 280 + Math.random() * 200, t: mid ? 0 : -Math.random() * .5, life: 2 + Math.random() * 1.6
            });
        }
    }
    function drawBits(dt) {
        bits = bits.filter(p => (p.t += dt) < p.life && p.y < H + 30);
        for (const p of bits) {
            if (p.t < 0) continue;
            p.vx *= Math.exp(-1.7 * dt); p.vy = (p.vy + p.g * dt) * Math.exp(-1.4 * dt);
            p.x += (p.vx + sin(p.t * 2.4 + p.p) * 22) * dt; p.y += p.vy * dt; p.r += p.w * dt;
            const al = Math.min(1, p.t / .08) * Math.min(1, (p.life - p.t) / .7), pop = Math.min(1, .3 + p.t * 5);
            g.globalAlpha = al;
            if (p.k === 'big' || p.k === 'mid') put(p.k, p.x, p.y, p.k === 'mid' ? sin(p.t * 3 + p.p) * .4 : p.r, p.s * pop * (.8 + S * .25));
            else if (p.k === 'sao') star4(p.x, p.y, p.s * 2.2 * (.6 + .4 * sin(p.t * 8 + p.p)), al);
            else {
                g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = g.strokeStyle = p.c;
                if (p.k === 'cham') { g.beginPath(); g.arc(0, 0, p.s * .8, 0, TAU); g.fill(); }
                else if (p.k === 'xoan') { g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -7); g.bezierCurveTo(8, -4, -8, 0, 0, 3); g.bezierCurveTo(5, 5, 1, 8, -2, 8); g.stroke(); }
                else { g.scale(1, .3 + .7 * Math.abs(cos(p.t * 4 + p.p))); const s = p.s * 1.7; g.beginPath(); g.moveTo(0, s); g.bezierCurveTo(-s, s * .3, -s * .8, -s, 0, -s * .7); g.bezierCurveTo(s * .8, -s, s, s * .3, 0, s); g.fill(); }
                g.restore();
            }
            g.globalAlpha = 1;
        }
    }
    function drawLights(dt) {
        const DEN = GIAY_CHUC + .3;
        if (!lights) return;
        if ((lights += dt) > DEN) { lights = 0; return; }
        const k = ease(clamp(lights / .4, 0, 1)) * ease(clamp((DEN - lights) / .5, 0, 1));
        const over = 1 + sin(clamp(lights / .9, 0, 1) * PI) * .35, wd = Math.min(V.width * .46, 300);
        for (const side of [0, 1]) {
            const x0 = side ? V.right - 8 : V.left + 8, d = side ? -1 : 1, seg = wd / 2;
            for (let j = 0; j < 2; j++) {
                const a = x0 + d * seg * j, sag = (j ? 15 : 21) * over * k, yy = V.top + 3 - (1 - k) * 26;
                g.globalAlpha = k;
                g.beginPath(); g.moveTo(a, yy); g.quadraticCurveTo(a + d * seg / 2, yy + sag * 2, a + d * seg, yy);
                g.lineWidth = 2.4; g.strokeStyle = noel ? '#1E7A42' : '#8E5A10'; g.stroke();
                for (let i = 1; i < 7; i++) {
                    const u = i / 7, x = a + d * seg * u, y = yy + 4 * u * (1 - u) * sag + 4, on = .55 + .45 * sin(lights * 7 + i * 2.1 + j + side * 2);
                    g.fillStyle = INK[(i + j) % INK.length];
                    g.globalAlpha = k * .28 * on; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill();
                    g.globalAlpha = k * (.55 + .45 * on); g.beginPath(); g.ellipse(x, y, 3, 4.2, 0, 0, TAU); g.fill();
                }
            }
        }
        g.globalAlpha = 1;
    }

    // ==================== Lời chúc ====================
    let chucT = 0;
    {
        const [a, b, c] = noel ? LOI_NOEL : LOI_TET;
        for (const [tag, t] of [['b', a], ['b', b], ['span', c]]) { const e = document.createElement(tag); e.textContent = t; loi.appendChild(e); }
    }
    function chuc() {
        loi.style.left = V.left + V.width / 2 + 'px'; loi.style.top = V.top + V.height * .45 + 'px';
        loi.style.fontSize = clamp(Math.min(V.width * .175, V.height * .19), 40, 108) + 'px';
        loi.classList.remove('di'); void loi.offsetWidth; loi.classList.add('ra');
        chucT = GIAY_CHUC;
        if (!calm.matches) burst();
        [1, 1.26, 1.498, 2].forEach((r, i) => ting(.42 + i * .1, r * .749, i * .085));   // chuỗi nốt đi lên
    }
    function hetChuc() { chucT = 0; loi.classList.remove('ra', 'di'); }

    // ==================== Chuyển động ====================
    // Mọi thứ đều là lò xo tắt dần, bộ phận nhẹ thì trễ hơn bộ phận nặng.
    const TOP = -30, LIM = .24;
    let on = false, raf = 0, last = 0, acc = 0, time = 0;
    let stage = '', left = 0, landed = false, push = [], dir = 1;
    let y0 = 0, y0v = 0, L = 0, Lv = 0, T = 0;            // độ cao cả bộ, độ dài dây
    let a = 0, av = 0, b = 0, bv = 0, c = 0, cw = 0;      // góc dây, góc chuông, góc quả lắc
    let A = 0, Av = 0, ph = 0;                            // dây uốn lượn: biên độ, pha
    let f = 0, fv = 0, q = 0, qv = 0, lag = 0, lagv = 0;  // phất phơ, co giãn, độ trễ
    let yaw = 0, yawv = 0, pit = 0, pitv = 0, ylag = 0;   // xoay quanh dây, ngả trước sau
    let P = [];

    function measure() {
        W = innerWidth; H = innerHeight; V = viewer.getBoundingClientRect();
        const dpr = Math.min(2, devicePixelRatio || 1);
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        S = clamp(Math.min(V.width / 390, V.height / 370), .8, 1.4);
        ax = V.left + V.width / 2;
        hang = V.top + Math.max(104 * S, V.height * .3) - TOP;
        if (gl) {
            const c = gl.canvas;
            cw3 = Math.min(W, Math.round(440 * S)); cx3 = clamp(ax - cw3 / 2, 0, W - cw3);
            c.width = cw3 * dpr; c.height = H * dpr;
            c.style.cssText = `left:${cx3}px;width:${cw3}px;height:${H}px`;
            gl.viewport(0, 0, c.width, c.height);
            gl.uniform4f(U.V, cx3 + cw3 / 2, H / 2, cw3 / 2, H / 2);
            gl.uniform1f(U.D, 1150 * S);
        }
    }
    function to(s, sec) { stage = s; left = sec; }
    function swing(...list) { for (const [t, k] of list) push.push({ t, k, n: .16 }); }

    function step(h) {
        time += h; left -= h;
        if (stage === 'treo') { T = hang; if (left <= 0) to('nhun', .13); }
        else if (stage === 'nhun') {
            T = hang + 24 * S;
            if (left <= 0) {                                // GIẬT: "keng" + tiếng vút, dây chùng uốn lượn
                to('bay', .52); Av += 260 * S; yawv += 3.4 * dir; bv += 1.8 * dir; cw -= 3 * dir;
                hit(1); ting(.5, 1.335, .07); vut(.55, 500, 2600, .3);
            }
        } else if (stage === 'bay') {
            T = Math.max(hang * .6, 125 * S);
            if (left <= 0) {                                // RÚT LÊN: rung liên hồi rồi mất hút
                to('len', 9); y0v = 150 * S; yawv += 10 * dir; btn.classList.remove('on');
                vut(.6, 700, 4200, .42);
                [0, .09, .18, .28].forEach((t, i) => ting(.75 - i * .13, 1 + (i % 2) * .06, t));
            }
        }
        const v0 = Lv + y0v;
        if (stage === 'len') y0v -= H * 8 * h;
        else y0v += (-y0 * 150 - y0v * 15) * h;
        y0 += y0v * h;
        const [k, d] = stage === 'bay' ? [62, 11] : stage === 'nhun' ? [190, 20] : [150, 14];
        Lv += ((T - L) * k - Lv * d) * h; L += Lv * h;
        if (!landed && y0 > -8) { landed = true; hit(.55, 1.01); }
        const vy = Lv + y0v;

        // Đẩy chuông từ từ trong 0,16 giây chứ không giật một phát
        for (const p of push) if ((p.t -= h) <= 0 && p.n > 0) {
            if (!p.d) { p.d = dir; dir = -dir; }
            const w = p.d * p.k * h / .16;
            bv += w; cw -= w * .7; av -= w * .09; yawv -= w * .3; pitv += Math.abs(w) * .4; p.n -= h;
        }
        push = push.filter(p => p.n > 0);

        // Dây chùng thì uốn lượn: chùng càng nhiều, sóng càng rộng
        const slack = Math.max(0, hang - L) / Math.max(60, L), want = Math.min(.17 * L, L / 3.4 * Math.sqrt(slack) * .5);
        Av += ((want - A) * 170 - Av * 13) * h; A += Av * h;
        ph += (stage === 'bay' ? 5.2 : 3) * h;

        av += (-13 * a - 1.5 * av) * h; a += av * h;
        const n = P.length, tip = n ? Math.atan2(-(P[n - 1][0] - P[n - 5][0]), P[n - 1][1] - P[n - 5][1]) : 0;
        bv += (-40 * (b - tip * .75) - 1.9 * bv) * h; b += bv * h;
        cw += (-17 * c - .7 * cw) * h; c += cw * h;
        const rel = c - b;
        if (Math.abs(rel) > LIM) {
            const s = Math.sign(rel), v = (cw - bv) * s;
            c = b + s * LIM;
            if (v > 0) { cw = bv - s * v * .4; if (v > .45 && landed && stage !== 'len') hit(clamp(.22 + v / 5, .25, .75), s > 0 ? 1 : .985); }
        }
        yawv += (-13 * yaw - 2.3 * yawv) * h; yaw += yawv * h; ylag += (yaw - ylag) * 9 * h;
        pitv += (-34 * pit - 2.2 * pitv) * h; pit += pitv * h;
        // Nơ, lá, khăn, chân tay: bay lên khi rơi, rũ xuống khi bị kéo lên
        fv += ((clamp(vy / S / 1500, -.45, .75) - f) * 130 - fv * 9) * h - (vy - v0) / S * .0011; f = clamp(f + fv * h, -.7, .85);
        qv += ((clamp(vy / S / 7500, -.09, .15) - q) * 260 - qv * 13) * h; q += qv * h;
        lagv += ((b - lag) * 70 - lagv * 7) * h; lag += lagv * h;
    }

    function rope() {
        const x1 = ax + sin(a) * L, yA = TOP + y0, y1 = yA + cos(a) * L;
        P = [];
        for (let i = 0; i <= RN; i++) {
            const u = i / RN, env = (.35 + .65 * sin(Math.min(1, u * 1.5) * PI / 2)) * Math.min(1, (1 - u) * 2.6), t = u * TAU * 1.15 - ph;
            P.push([ax + (x1 - ax) * u + A * env * sin(t), yA + (y1 - yA) * u, A * env * .75 * cos(t)]);
        }
    }
    function drawBell() {
        const n = P.length - 1, [x, y] = P[n], w = lag - b;
        bong.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${S.toFixed(3)})`;
        cham.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${S.toFixed(3)})`;
        if (!gl) return;
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        // Dây: ống tròn xoắn ba sợi
        const R = 5 * S;
        for (let j = n, len = 0, o; j >= 0; j--) {
            const p = P[j], u = P[Math.max(0, j - 1)], v = P[Math.min(n, j + 1)];
            let tx = v[0] - u[0], ty = v[1] - u[1], tz = v[2] - u[2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
            let nx = ty, ny = -tx; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
            const bx = -tz * ny, by = tz * nx, bz = tx * ny - ty * nx;
            if (j < n) len += Math.hypot(P[j + 1][0] - p[0], P[j + 1][1] - p[1], P[j + 1][2] - p[2]);
            o = j * (RS + 1) * 10;
            for (let i = 0; i <= RS; i++, o += 10) {
                const t = i / RS * TAU, cs = cos(t), sn = sin(t), ex = nx * cs + bx * sn, ey = ny * cs + by * sn, ez = bz * sn;
                ropeA[o] = p[0] + ex * R; ropeA[o + 1] = p[1] + ey * R; ropeA[o + 2] = p[2] + ez * R;
                ropeA[o + 3] = ex; ropeA[o + 4] = ey; ropeA[o + 5] = ez;
                ropeA[o + 6] = len / (34 * S); ropeA[o + 7] = i / RS; ropeA[o + 8] = ropeA[o + 9] = 0;
            }
        }
        draw3(ropeV, I, 1);

        const sy = S * (1 + q), sx = S * (1 - q * .7), root = M(Tr(x, y), Rz(b), Rx(.1 + pit), Sc(sx, sy, sx)), B = mul(root, Ry(yaw));
        draw3(parts.bell, B);
        draw3(parts.tongue, M(root, Tr(0, 44, 0), Rz(c - b), Rx(-pit * .6)));
        const yl = (ylag - yaw) * .5, no = M(B, Tr(0, 27, 28), Rx(.22));
        for (const s of [1, -1]) {
            const m = mul(no, Sc(s, 1, 1));
            draw3(parts.side, M(m, Tr(5, 6, -7), Rz(.12 - f * .7 + w * s * .35), Ry(.26 + yl * s)));
            draw3(parts.tail, M(m, Tr(0, 2, 0), Rz(-f * 1.2 + w * s * 1.1 + sin(time * 5 + s) * .035), Rx(.1 + f * .3), Ry(yl * s)));
            draw3(parts.loop, M(m, Rz(-f * .45 + w * s * .3), Ry(.2 + yl * s * .7), Sc(1 + f * .08, 1 - f * .1, 1)));
        }
        draw3(parts.knot, M(no, Tr(0, 0, 3), Rz(w * .3)));

        // Nhân vật ôm dây ngay trên quả chuông
        let i = n, d = 0;
        while (i > 1 && d < 36 * sy) { d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); i--; }
        const j = Math.max(0, i - 4), k = Math.min(n, i + 4), tilt = Math.atan2(-(P[k][0] - P[j][0]), P[k][1] - P[j][1]) * .8 + b * .2, wv = sin(time * 8.5), kd = noel ? 2 : 0;
        const C = M(Tr(P[i][0], P[i][1], P[i][2]), Rz(tilt), Ry(clamp(ylag * .8, -1.1, 1.1)), Rx(.06 + pit * .5), Sc(S * (1 - q * .5), S * (1 + q * .8), S), Tr(17, 0, 7));
        draw3(parts.leg, M(C, Tr(6, 17, 1), Rz(-.4 - f * .9 + w * 1.2 + wv * .05), Rx(f * .5)), kd);
        draw3(parts.leg, M(C, Tr(-5, 18, 2), Rz(.25 - f * .6 + w * .9 - wv * .05), Rx(-f * .3)), kd);
        draw3(parts.scarf, M(C, Tr(6, -11, 2), Rz(-.45 - f * 1.5 + w * 1.4 + sin(time * 6) * .06), Rx(-yl)));
        draw3(parts.arm, M(C, Tr(10, -6, 0), Rz(-.15 - f * .8 + (stage === 'treo' ? wv * .32 : 0) + w)), kd);
        draw3(parts.torso, M(C, Rz(w * .2)), kd);
        draw3(parts.head, M(C, Tr(1, -13, 1), Rz(-w * .5 + f * .2 + sin(time * 3) * .05), Ry(-ylag * .35 + sin(time * 2.1) * .12), Rx(f * .25)), kd);
        draw3(parts.collar, M(C, Tr(0, -12, 0), Rz(w * .2)));
        draw3(parts.grab, M(C, Tr(-9, -5, 0), Rz(f * .15)), kd);
    }
    function drawStars() {
        const [, y] = P[P.length - 1];
        for (const s of stars) {
            const u = (time - s.t) / s.d;
            if (u > 0 && u < 1) star4(ax + s.x * S, y + s.y * S, s.s * S * sin(u * PI) * (.85 + .15 * sin(time * 14)), Math.min(1, sin(u * PI) * 1.6));
        }
    }
    function start() {
        hetChuc(); bits = []; lights = 0;
        y0v = Lv = av = bv = cw = A = Av = f = fv = q = qv = lagv = time = acc = pit = pitv = yawv = 0;
        L = T = hang; y0 = -hang - 175 * S; a = -.05; b = lag = .24; c = .1; ph = .4; yaw = ylag = -1.15;
        landed = false; dir = -1; push = []; P = [];
        to('treo', GIAY);
        swing([.3, 2.1], [.76, 1.9], [1.24, 1.5]);
        stars = Array.from({ length: 9 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (30 + Math.random() * 64), y: -120 + Math.random() * 110, s: 8 + Math.random() * 9, t: .14 + i * .16 + Math.random() * .1, d: .55 + Math.random() * .4 }));
    }
    const hide3 = () => { if (gl) gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); bong.style.transform = cham.style.transform = 'translateY(-999px)'; };
    function frame(t) {
        const dt = clamp((t - last) / 1000 || 0, 0, .05);
        last = t; acc += dt;
        while (acc > 1 / 240) { if (stage) step(1 / 240); acc -= 1 / 240; }
        g.clearRect(0, 0, W, H);
        drawLights(dt);
        if (stage) {
            rope();
            drawBell(); drawStars();
            if (stage === 'len' && TOP + y0 + L < -170 * S) { stage = ''; hide3(); chuc(); }
        }
        drawBits(dt);
        if (chucT) { chucT -= dt; if (chucT <= .45) loi.classList.add('di'); if (chucT <= 0) hetChuc(); }
        if (!stage && !bits.length && !lights && !chucT) return stop();
        raf = requestAnimationFrame(frame);
    }
    function stop() { on = false; stage = ''; cancelAnimationFrame(raf); g.clearRect(0, 0, W, H); hide3(); hetChuc(); box.classList.remove('on'); btn.classList.remove('on'); }

    let calmT = [];
    function ring(from) {
        btn.classList.remove('moi');
        try { sound(); } catch (e) { /* máy không hỗ trợ âm thanh thì vẫn chạy hình */ }
        try { init3d(); } catch (e) { console.warn('chuong:', e); }
        btn.classList.add('on');
        if (calm.matches) {                              // máy bật "giảm chuyển động": hiện chuông đứng yên, kêu, rồi lời chúc
            calmT.forEach(clearTimeout); measure(); start(); stage = '';
            y0 = a = b = c = lag = 0; yaw = ylag = -.35; g.clearRect(0, 0, W, H); box.classList.add('on');
            rope(); drawBell(); hit(.8);
            calmT = [setTimeout(() => ting(.6, .985), 420), setTimeout(() => { hide3(); chuc(); }, 1500), setTimeout(stop, 1500 + GIAY_CHUC * 1000)];
            return;
        }
        if (stage && stage !== 'len') {                  // đang treo hoặc đang nảy: rung thêm
            if (from) dir = from;
            to('treo', 1.5); push = []; swing([0, 2.6], [.48, 1.9], [.96, 1.4]);
            return;
        }
        measure(); start();
        if (on) return;
        on = true;
        box.classList.add('on');
        cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame);
    }
    btn.addEventListener('click', () => ring());
    cham.addEventListener('pointerdown', (e) => { e.preventDefault(); if (P.length) ring(e.clientX < P[P.length - 1][0] ? -1 : 1); });
    addEventListener('resize', () => { if (on) measure(); });
    // Dựng khối 3D sẵn lúc máy rảnh để lần bấm đầu không bị khựng
    const lazy = () => { try { init3d(); } catch (e) { console.warn('chuong:', e); } };
    addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(lazy), 1200));
})();
