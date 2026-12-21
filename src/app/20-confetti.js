/* ============================================================
   Confetti — one fixed canvas, capped particles, reduced-motion aware
   ============================================================ */

RD.Confetti = class Confetti {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.parts = [];
    this.raf = 0;
    this.last = 0;
    this.dpr = 1;
    this.width = 0;
    this.height = 0;
    this.colors = ['#e8cf98', '#c9a45c', '#f4ead7', '#c21825', '#e2444a', '#2f6f5e', '#8d6a2f', '#d7d9d1'];
    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  burst(x, y, options = {}) {
    if (!this.ctx || RD.reduceMotion.matches) return;
    const {
      count = 110,
      speedMin = 260,
      speedMax = 820,
      gravity = 880,
      lifeMin = 1.3,
      lifeMax = 2.3,
      spread = Math.PI * 2,
      angle = -Math.PI / 2,
      upward = 170
    } = options;

    const available = Math.max(0, 420 - this.parts.length);
    const total = Math.min(count, available);

    for (let i = 0; i < total; i += 1) {
      const theta = angle + (Math.random() - 0.5) * spread;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const life = lifeMin + Math.random() * (lifeMax - lifeMin);
      const rect = Math.random() > 0.28;
      this.parts.push({
        x,
        y,
        vx: Math.cos(theta) * speed,
        vy: Math.sin(theta) * speed - upward * Math.random(),
        w: rect ? 3 + Math.random() * 5 : 2 + Math.random() * 3,
        h: rect ? 6 + Math.random() * 8 : 2 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 12,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        rect,
        life,
        maxLife: life,
        gravity,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 1.6 + Math.random() * 2.2
      });
    }

    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(t => this.frame(t));
    }
  }

  frame(now) {
    const dt = Math.min((now - this.last) / 1000, 0.035);
    this.last = now;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.parts.length - 1; i >= 0; i -= 1) {
      const p = this.parts[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.parts.splice(i, 1);
        continue;
      }
      p.vx *= Math.exp(-1.05 * dt);
      p.vy = p.vy * Math.exp(-0.42 * dt) + p.gravity * dt;
      p.wobble += p.wobbleSpeed * dt;
      p.x += p.vx * dt + Math.sin(p.wobble) * 14 * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;

      const alpha = Math.min(1, p.life / 0.55);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.rect) {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * (0.6 + Math.abs(Math.cos(p.wobble)) * 0.5));
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (this.parts.length) {
      this.raf = requestAnimationFrame(t => this.frame(t));
    } else {
      this.raf = 0;
      ctx.clearRect(0, 0, this.width, this.height);
    }
  }
};
