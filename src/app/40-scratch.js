/* ============================================================
   Scratch-off foil hint — pointer + keyboard, coverage detection
   ============================================================ */

RD.Scratch = class Scratch {
  constructor(root, options = {}) {
    this.root = root;
    this.canvas = root.querySelector('.scratch__canvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.index = options.index || 0;
    this.onReveal = options.onReveal || null;
    this.onScratch = options.onScratch || null;
    this.revealed = false;
    this.painting = false;
    this.last = null;
    this.lastCheck = 0;
    this.lastWidth = 0;
    this.lastHeight = 0;
    this.abort = new AbortController();

    if (!this.canvas || !this.ctx) return;

    this.root.classList.remove('is-revealed');
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute('aria-hidden', 'false');
    this.canvas.setAttribute('aria-label', 'Scratch or press Enter to reveal hint ' + (this.index + 1) + ' in English and Russian');

    const opts = { signal: this.abort.signal };
    this.canvas.addEventListener('pointerdown', event => this.pointerDown(event), opts);
    this.canvas.addEventListener('pointermove', event => this.pointerMove(event), opts);
    this.canvas.addEventListener('pointerup', () => this.pointerUp(), opts);
    this.canvas.addEventListener('pointercancel', () => this.pointerUp(), opts);
    this.canvas.addEventListener('lostpointercapture', () => this.pointerUp(), opts);
    this.canvas.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      this.reveal(true);
    }, opts);

    window.requestAnimationFrame(() => this.drawFoil());

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!this.revealed) this.drawFoil();
      }).catch(() => {});
    }
  }

  destroy() {
    this.abort.abort();
    this.revealed = true;
  }

  brushRadius() {
    const h = this.canvas.clientHeight || 48;
    return RD.clamp(h * 0.26, 12, 26);
  }

  drawFoil() {
    if (!this.ctx || this.revealed) return;
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (!width || !height) {
      window.requestAnimationFrame(() => this.drawFoil());
      return;
    }

    this.lastWidth = width;
    this.lastHeight = height;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';

    const base = ctx.createLinearGradient(0, 0, width, height);
    base.addColorStop(0, '#952c2c');
    base.addColorStop(0.28, '#6b1417');
    base.addColorStop(0.52, '#8a2424');
    base.addColorStop(0.72, '#5a0d10');
    base.addColorStop(1, '#3f070b');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);

    const sheen = ctx.createLinearGradient(0, 0, width, 0);
    sheen.addColorStop(0, 'rgba(255, 228, 194, .02)');
    sheen.addColorStop(0.16, 'rgba(255, 228, 194, .11)');
    sheen.addColorStop(0.29, 'rgba(255, 228, 194, .03)');
    sheen.addColorStop(0.45, 'rgba(255, 228, 194, .008)');
    sheen.addColorStop(0.62, 'rgba(255, 228, 194, .08)');
    sheen.addColorStop(0.78, 'rgba(255, 228, 194, .02)');
    sheen.addColorStop(1, 'rgba(255, 228, 194, .05)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = 0.09;
    ctx.strokeStyle = 'rgba(255, 236, 214, 1)';
    ctx.lineWidth = 0.8;
    for (let x = -height; x < width + height; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }
    ctx.restore();

    const speckCount = Math.min(300, Math.floor((width * height) / 130));
    for (let i = 0; i < speckCount; i += 1) {
      const alpha = Math.random() * 0.09;
      ctx.fillStyle = Math.random() > 0.45 ? 'rgba(255,240,220,' + alpha + ')' : 'rgba(30,0,0,' + alpha + ')';
      ctx.fillRect(Math.random() * width, Math.random() * height, 1, 1);
    }

    const vignette = ctx.createLinearGradient(0, 0, 0, height);
    vignette.addColorStop(0, 'rgba(255, 255, 255, .09)');
    vignette.addColorStop(0.14, 'rgba(255, 255, 255, 0)');
    vignette.addColorStop(0.84, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, .28)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(255, 224, 184, .2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(2.5, 2.5, width - 5, height - 5);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '600 6px Manrope, Avenir Next, sans-serif';
    ctx.fillStyle = 'rgba(255, 232, 202, .38)';
    ctx.fillText('HINT ' + (this.index + 1), 11, 11);

    ctx.font = '600 8px Manrope, Avenir Next, sans-serif';
    ctx.fillStyle = 'rgba(255, 236, 206, .74)';
    this.drawTracked(ctx, 'SCRATCH TO REVEAL', width / 2, height / 2 + 1, 2.1);

    const diamondY = height / 2 + 1;
    const diamondGap = Math.min(94, width * 0.32);
    ctx.strokeStyle = 'rgba(255, 226, 186, .38)';
    ctx.lineWidth = 1;
    [width / 2 - diamondGap, width / 2 + diamondGap].forEach(cx => {
      ctx.beginPath();
      ctx.moveTo(cx, diamondY - 2.6);
      ctx.lineTo(cx + 2.6, diamondY);
      ctx.lineTo(cx, diamondY + 2.6);
      ctx.lineTo(cx - 2.6, diamondY);
      ctx.closePath();
      ctx.stroke();
    });

    this.lastCheck = 0;
  }

  drawTracked(ctx, text, centerX, centerY, tracking) {
    const chars = Array.from(text);
    const widths = chars.map(char => ctx.measureText(char).width);
    const total = widths.reduce((sum, w) => sum + w, 0) + tracking * (chars.length - 1);
    let x = centerX - total / 2;
    chars.forEach((char, index) => {
      ctx.fillText(char, x, centerY);
      x += widths[index] + tracking;
    });
  }

  point(event) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  scratchAt(x, y) {
    const ctx = this.ctx;
    const radius = this.brushRadius();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }

  pointerDown(event) {
    if (this.revealed || event.button > 0) return;
    event.preventDefault();
    this.painting = true;
    try { this.canvas.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
    const p = this.point(event);
    this.last = p;
    this.scratchAt(p.x, p.y);
    if (this.onScratch) this.onScratch();
    this.checkCoverage(true);
  }

  pointerMove(event) {
    if (!this.painting || this.revealed) return;
    event.preventDefault();
    const p = this.point(event);
    const last = this.last || p;
    const dx = p.x - last.x;
    const dy = p.y - last.y;
    const distance = Math.hypot(dx, dy);
    const radius = this.brushRadius();
    const steps = Math.max(1, Math.ceil(distance / (radius * 0.55)));
    for (let i = 1; i <= steps; i += 1) {
      this.scratchAt(last.x + (dx * i) / steps, last.y + (dy * i) / steps);
    }
    this.last = p;
    if (this.onScratch) this.onScratch();
    this.checkCoverage(false);
  }

  pointerUp() {
    if (!this.painting) return;
    this.painting = false;
    this.last = null;
    this.checkCoverage(true);
  }

  checkCoverage(force) {
    if (this.revealed) return;
    const now = performance.now();
    if (!force && now - this.lastCheck < 140) return;
    this.lastCheck = now;

    let data;
    try {
      data = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height).data;
    } catch (error) {
      return;
    }

    let clear = 0;
    let total = 0;
    const stride = 16;
    for (let i = 3; i < data.length; i += stride) {
      total += 1;
      if (data[i] < 18) clear += 1;
    }
    if (total && clear / total >= 0.42) {
      this.reveal(false);
    }
  }

  reveal(viaKeyboard) {
    if (this.revealed) return;
    this.revealed = true;
    this.root.classList.add('is-revealed');
    this.canvas.tabIndex = -1;
    this.canvas.setAttribute('aria-hidden', 'true');
    this.canvas.setAttribute('aria-label', 'Hint ' + (this.index + 1) + ' revealed');
    if (this.onReveal) this.onReveal(this.index, viaKeyboard);
  }

  onResize() {
    if (this.revealed) return;
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (Math.abs(width - this.lastWidth) > 2 || Math.abs(height - this.lastHeight) > 2) {
      this.drawFoil();
    }
  }
};
