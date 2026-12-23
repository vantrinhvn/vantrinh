// CHIỀU SÂU 3D: các lớp trôi lệch nhau và ảnh nghiêng theo chuột / độ nghiêng điện thoại.
//  - class "d3-layer" + data-depth="N": lớp trôi N pixel (số dương = gần mắt, số âm = ở xa)
//  - class "d3-tilt"  + data-tilt="N":  nghiêng tối đa N độ
(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.body.classList.add('d3');

    const wrapper = document.getElementById('imageWrapper');
    const panel = document.querySelector('.panel');
    if (panel) { panel.classList.add('d3-tilt'); panel.dataset.tilt = 4; }
    const depth = { h1: 26, h2: 12, h3: 34, h4: 15, h5: 28 };
    for (const k in depth) {
        const h = document.querySelector('.hang.' + k);
        if (h) { h.classList.add('d3-layer'); h.dataset.depth = depth[k]; }
    }

    const layers = document.getElementsByClassName('d3-layer');
    const tilts = document.getElementsByClassName('d3-tilt');
    const knBoxes = document.getElementsByClassName('kn-3d');
    const kn = document.getElementById('kn');
    const clamp = (v) => Math.max(-1, Math.min(1, v));

    let mx = 0, my = 0, lastMove = -1e9;       // chuột / ngón tay
    let gx = 0, gy = 0, g0 = null, b0 = null;  // cảm biến nghiêng
    let x = 0, y = 0;

    addEventListener('pointermove', (e) => {
        mx = clamp(e.clientX / innerWidth * 2 - 1);
        my = clamp(e.clientY / innerHeight * 2 - 1);
        lastMove = performance.now();
    }, { passive: true });
    addEventListener('deviceorientation', (e) => {
        if (e.gamma == null || e.beta == null) return;
        const land = Math.abs((screen.orientation && screen.orientation.angle) || 0) === 90;
        const g = land ? e.beta : e.gamma, b = land ? e.gamma : e.beta;
        if (g0 === null || Math.abs(g - g0) > 60 || Math.abs(b - b0) > 60) { g0 = g; b0 = b; }
        gx = clamp((g - g0) / 16); gy = clamp((b - b0) / 16);
        g0 += (g - g0) * 0.01; b0 += (b - b0) * 0.01;   // cầm tư thế nào thì dần coi đó là thẳng
    }, { passive: true });

    function frame(t) {
        requestAnimationFrame(frame);
        const hand = t - lastMove < 2500 ? 1 : 0;
        // Luôn đung đưa rất nhẹ để thấy chiều sâu cả khi để yên
        const tx = clamp(mx * hand + gx + Math.sin(t / 2600) * 0.32);
        const ty = clamp(my * hand + gy + Math.cos(t / 3300) * 0.24);
        x += (tx - x) * 0.07; y += (ty - y) * 0.07;

        if (kn && kn.classList.contains('on')) {
            for (const b of knBoxes) b.style.transform = `rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 13).toFixed(2)}deg)`;
            return;
        }
        for (const el of layers) {
            const d = +el.dataset.depth;
            el.style.translate = `${(-x * d).toFixed(1)}px ${(-y * d * 0.6).toFixed(1)}px`;
        }
        // Đang gõ chữ thì giữ thẻ đứng yên
        const typing = document.activeElement && document.activeElement.tagName === 'INPUT';
        for (const el of tilts) {
            const a = typing ? 0 : Math.hypot(x, y) * el.dataset.tilt;
            el.style.rotate = a < 0.02 ? 'none' : `${(-y).toFixed(3)} ${x.toFixed(3)} 0 ${a.toFixed(2)}deg`;
        }
        if (wrapper) wrapper.style.transform = `rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg)`;
    }
    requestAnimationFrame(frame);
})();
