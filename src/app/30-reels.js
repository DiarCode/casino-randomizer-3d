/* ============================================================
   Reel physics — constant spin, then an under-damped spring
   ============================================================ */

RD.Reel = class Reel {
  constructor(root, index, handlers = {}) {
    this.root = root;
    this.strip = root.querySelector('.reel__strip');
    this.index = index;
    this.onTick = handlers.onTick || null;
    this.onStop = handlers.onStop || null;
    this.symbols = [];
    this.cellH = 0;
    this.reelH = 0;
    this.cycle = 0;
    this.pos = 0;
    this.velocity = 0;
    this.raf = 0;
    this.currentIndex = 0;
    this.spinning = false;
    this.resolve = null;
  }

  makeCell(symbol) {
    const cell = document.createElement('div');
    if (symbol.type === 'digit') {
      cell.className = 'reel__cell reel__cell--digit';
      const digit = document.createElement('span');
      digit.className = 'reel__digit';
      digit.textContent = symbol.code;
      const tick = document.createElement('span');
      tick.className = 'reel__tick';
      cell.append(digit, tick);
    } else {
      cell.className = 'reel__cell ' + (symbol.type === 'brand' ? 'reel__cell--brand' : 'reel__cell--cat');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'reel__icon');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#i-' + symbol.icon);
      svg.appendChild(use);
      const code = document.createElement('span');
      code.className = 'reel__code';
      code.textContent = symbol.code;
      cell.append(svg, code);
    }
    return cell;
  }

  build(symbols, initialIndex = 0) {
    this.symbols = symbols;
    const frag = document.createDocumentFragment();
    for (let cycle = 0; cycle < 2; cycle += 1) {
      symbols.forEach(symbol => frag.appendChild(this.makeCell(symbol)));
    }
    this.strip.replaceChildren(frag);
    this.measure();
    this.snapTo(initialIndex);
  }

  measure() {
    const first = this.strip.firstElementChild;
    this.cellH = first ? first.getBoundingClientRect().height : 0;
    this.reelH = this.root.clientHeight;
    this.cycle = this.cellH * this.symbols.length;
  }

  centerOffset(index) {
    return index * this.cellH - (this.reelH - this.cellH) / 2;
  }

  normalize(pos) {
    if (!this.cycle) return 0;
    return ((pos % this.cycle) + this.cycle) % this.cycle;
  }

  render(pos) {
    if (!this.cycle) return;
    const wrapped = this.normalize(pos);
    this.strip.style.transform = 'translate3d(0, ' + (-wrapped) + 'px, 0)';
  }

  snapTo(index) {
    this.measure();
    if (!this.cycle) return;
    this.currentIndex = index;
    this.pos = this.centerOffset(index);
    this.render(this.pos);
  }

  spinTo(index, options = {}) {
    const {
      startDelay = 0,
      freeDuration = 800,
      baseSpeed = 2700
    } = options;

    return new Promise(resolve => {
      this.cancel();
      this.measure();
      if (!this.cellH || !this.cycle) {
        this.snapTo(index);
        resolve();
        return;
      }

      this.currentIndex = index;
      this.pos = this.normalize(this.pos);
      this.velocity = baseSpeed * (1 + this.index * 0.055);
      this.spinning = true;
      this.resolve = resolve;
      this.root.classList.add('is-spinning');

      const started = performance.now() + Math.max(0, startDelay);
      const free = freeDuration * (1 + this.index * 0.18);
      let phase = 'waiting';
      let target = 0;
      let previousCell = Math.floor(this.pos / this.cellH);
      let last = performance.now();

      const frame = now => {
        const dt = Math.min((now - last) / 1000, 0.04);
        last = now;

        if (now < started) {
          this.raf = requestAnimationFrame(frame);
          return;
        }

        if (phase === 'waiting') phase = 'free';

        if (phase === 'free') {
          this.pos += this.velocity * dt;
          if (now - started >= free) {
            phase = 'spring';
            let destination = this.centerOffset(index);
            while (destination < this.pos + this.cycle * 0.8) destination += this.cycle;
            target = destination;
          }
        } else {
          const stiffness = 150;
          const damping = 20;
          const acceleration = -stiffness * (this.pos - target) - damping * this.velocity;
          this.velocity += acceleration * dt;
          this.pos += this.velocity * dt;
          if (Math.abs(target - this.pos) < 0.4 && Math.abs(this.velocity) < 8) {
            this.pos = target;
            this.finish();
            return;
          }
        }

        this.render(this.pos);

        const cell = Math.floor(this.pos / this.cellH);
        if (cell !== previousCell) {
          previousCell = cell;
          if (this.onTick) this.onTick(this.index);
        }

        const blur = Math.min(2.6, Math.abs(this.velocity) / 1250);
        this.strip.style.filter = blur > 0.08 ? 'blur(' + blur.toFixed(2) + 'px)' : 'none';
        this.raf = requestAnimationFrame(frame);
      };

      this.raf = requestAnimationFrame(frame);
    });
  }

  finish() {
    this.spinning = false;
    this.root.classList.remove('is-spinning');
    this.strip.style.filter = 'none';
    this.render(this.pos);
    this.root.classList.add('is-settling');
    window.setTimeout(() => this.root.classList.remove('is-settling'), 420);
    if (this.onStop) this.onStop(this.index);
    const done = this.resolve;
    this.resolve = null;
    if (done) done();
  }

  cancel() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  reflow() {
    if (this.spinning) return;
    this.snapTo(this.currentIndex || 0);
  }
};
