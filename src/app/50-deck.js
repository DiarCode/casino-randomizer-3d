/* ============================================================
   Deck — shuffled once, drawn without repeats, remembered
   ============================================================ */

RD.Deck = class Deck {
  constructor(options = {}) {
    this.key = 'equiplend.deck.v2';
    this.version = RD.BANK.version || 1;
    this.onChange = options.onChange || null;
    this.reshuffled = false;
    this.order = [];
    this.cursor = 0;
    this.load();
  }

  get total() {
    return RD.TOTAL;
  }

  get count() {
    return this.cursor;
  }

  makeOrder() {
    return RD.shuffle(RD.BANK.questions.map(q => q.id));
  }

  isValidOrder(order) {
    return Array.isArray(order)
      && order.length === RD.TOTAL
      && new Set(order).size === RD.TOTAL
      && order.every(id => RD.BY_ID.has(id));
  }

  load() {
    const raw = RD.storageGet(this.key);
    if (raw) {
      try {
        const saved = JSON.parse(raw);
        if (
          saved
          && saved.version === this.version
          && this.isValidOrder(saved.order)
          && Number.isInteger(saved.cursor)
          && saved.cursor >= 0
          && saved.cursor <= saved.order.length
        ) {
          this.order = saved.order;
          this.cursor = saved.cursor;
          this.notify();
          return;
        }
      } catch (error) { /* fall through to a fresh deck */ }
    }
    this.order = this.makeOrder();
    this.cursor = 0;
    this.save();
    this.notify();
  }

  save() {
    RD.storageSet(this.key, JSON.stringify({
      version: this.version,
      order: this.order,
      cursor: this.cursor
    }));
  }

  reset() {
    this.order = this.makeOrder();
    this.cursor = 0;
    this.reshuffled = false;
    this.save();
    this.notify();
  }

  draw() {
    this.reshuffled = false;
    if (this.cursor >= this.order.length) {
      this.order = this.makeOrder();
      this.cursor = 0;
      this.reshuffled = true;
    }
    const id = this.order[this.cursor];
    this.cursor += 1;
    this.save();
    this.notify();
    return RD.BY_ID.get(id);
  }

  notify() {
    if (this.onChange) this.onChange(this);
  }
};
