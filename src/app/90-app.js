/* ============================================================
   The Requirements Draw — application controller
   ============================================================ */

(() => {
  'use strict';

  if (!RD || !RD.TOTAL) {
    const stage = document.querySelector('.stage');
    if (stage) {
      stage.innerHTML = '<p style="color:#f4ead7;text-align:center;padding:40px">The question deck could not be loaded.</p>';
    }
    return;
  }

  const $ = RD.$;
  const $$ = RD.$$;

  const els = {
    machine: $('#machineEl'),
    reels: $$('.reel'),
    reelWindow: $('#reelWindow'),
    console: $('.console'),
    jewel: $('#jewelButton'),
    lever: $('#lever'),
    leverArm: $('.lever__arm'),
    dispenser: $('#dispenser'),
    prompt: $('#prompt'),
    promptText: $('#promptText'),
    deckCount: $('#deckCount'),
    deckTotal: $('#deckTotal'),
    deckBar: $('#deckBar'),
    deckPlate: $('#deckPlate'),
    confetti: $('#confetti'),
    motes: $('#motes'),
    overlay: $('#overlay'),
    overlayBackdrop: $('#overlayBackdrop'),
    closeButton: $('#closeButton'),
    cardShell: $('#cardShell'),
    faceFront: $('#faceFront'),
    faceBack: $('#faceBack'),
    frontScroll: $('#frontScroll'),
    backScroll: $('#backScroll'),
    cardBadge: $('#cardBadge'),
    cardBadgeIcon: $('#cardBadgeIcon'),
    cardBadgeText: $('#cardBadgeText'),
    cardSerial: $('#cardSerial'),
    cardTheme: $('#cardTheme'),
    cardQuestionEn: $('#cardQuestionEn'),
    cardQuestionRu: $('#cardQuestionRu'),
    cardBasisText: $('#cardBasisText'),
    cardTurns: $('#cardTurns'),
    hintTexts: [$('#hintText0'), $('#hintText1')],
    answerBadgeText: $('#answerBadgeText'),
    answerSerial: $('#answerSerial'),
    answerTitle: $('#answerTitle'),
    answerEn: $('#answerEn'),
    answerRu: $('#answerRu'),
    answerSourceText: $('#answerSourceText'),
    answerFooterNote: $('#answerFooterNote'),
    answerTurns: $('#answerTurns'),
    flipButton: $('#flipButton'),
    flipBack: $('#flipBack'),
    nextFront: $('#nextFront'),
    nextBack: $('#nextBack'),
    soundButton: $('#soundButton'),
    guideButton: $('#guideButton'),
    resetButton: $('#resetButton'),
    guide: $('#guide'),
    guideClose: $('#guideClose'),
    guideCta: $('#guideCta'),
    guideBankTitle: $('#guideBankTitle'),
    guideBankSource: $('#guideBankSource'),
    guideBankNote: $('#guideBankNote'),
    live: $('#live')
  };

  const audio = new RD.Audio();
  const confetti = new RD.Confetti(els.confetti);

  const state = {
    busy: false,
    overlayOpen: false,
    closing: false,
    flipped: false,
    card: null,
    lastFocus: null,
    scratches: [],
    settleTimer: 0,
    booted: false
  };

  const SETTINGS_KEY = 'equiplend.settings.v1';
  let settings = { sound: true };

  try {
    const saved = JSON.parse(RD.storageGet(SETTINGS_KEY) || 'null');
    if (saved && typeof saved.sound === 'boolean') settings.sound = saved.sound;
  } catch (error) { /* defaults */ }

  audio.muted = !settings.sound;

  const deck = new RD.Deck({ onChange: updateDeckUi });

  const digitSymbols = Array.from({ length: 10 }, (_, i) => ({ type: 'digit', code: String(i) }));
  const Q_REEL_INDEX = 1;
  const reelSymbols = [
    [
      { type: 'brand', icon: 'spark', code: 'SRS' },
      { type: 'brand', icon: 'question', code: 'Q' },
      ...RD.BANK.categories.map(cat => ({ type: 'cat', icon: cat.icon, code: cat.id }))
    ],
    digitSymbols,
    digitSymbols
  ];

  const reels = els.reels.map((root, index) => new RD.Reel(root, index, {
    onTick: () => audio.tick(),
    onStop: index => handleReelStop(index)
  }));

  /* ---------- deck + prompt ---------- */

  function updateDeckUi(instance) {
    const count = instance.count;
    if (els.deckCount) els.deckCount.textContent = String(count);
    if (els.deckBar) els.deckBar.style.width = ((count / instance.total) * 100).toFixed(2) + '%';
    if (state.booted && !state.busy && !state.overlayOpen) refreshPrompt();
  }

  function setPrompt(text, busy = false) {
    if (!els.promptText) return;
    els.promptText.textContent = text;
    els.prompt.classList.toggle('is-busy', Boolean(busy));
  }

  function refreshPrompt() {
    if (!state.booted || state.busy || state.overlayOpen) return;
    if (deck.count >= RD.TOTAL) {
      setPrompt('The deck is spent — pull to shuffle again');
    } else {
      setPrompt('Pull the lever or press the jewel');
    }
  }

  /* ---------- sound ---------- */

  function ensureAudio() {
    if (settings.sound) audio.init();
  }

  function applySoundUi() {
    if (!els.soundButton) return;
    els.soundButton.classList.toggle('is-muted', !settings.sound);
    els.soundButton.setAttribute('aria-pressed', String(settings.sound));
    els.soundButton.setAttribute('aria-label', settings.sound ? 'Turn sound off' : 'Turn sound on');
    els.soundButton.dataset.tip = settings.sound ? 'Sound on' : 'Sound off';
  }

  function toggleSound() {
    settings.sound = !settings.sound;
    RD.storageSet(SETTINGS_KEY, JSON.stringify(settings));
    audio.setMuted(!settings.sound);
    if (settings.sound) {
      audio.init();
      audio.reveal();
    }
    applySoundUi();
  }

  /* ---------- machine helpers ---------- */

  function setDrawEnabled(enabled) {
    els.jewel.disabled = !enabled;
    els.lever.disabled = !enabled;
    if (enabled && !state.overlayOpen) els.jewel.classList.add('is-pulsing');
  }

  function bumpMachine() {
    if (RD.reduceMotion.matches) return;
    els.machine.classList.remove('is-bumping');
    void els.machine.offsetWidth;
    els.machine.classList.add('is-bumping');
  }

  function pullLever(reduce) {
    if (!els.leverArm || reduce) return;
    els.leverArm.getAnimations().forEach(animation => animation.cancel());
    els.leverArm.animate([
      { transform: 'translateX(-50%) rotate(0deg)', offset: 0 },
      { transform: 'translateX(-50%) rotate(11deg)', offset: 0.07, easing: 'cubic-bezier(.2,.8,.3,1)' },
      { transform: 'translateX(-50%) rotate(37deg)', offset: 0.24, easing: 'cubic-bezier(.18,.72,.32,1)' },
      { transform: 'translateX(-50%) rotate(34deg)', offset: 0.6, easing: 'ease-in-out' },
      { transform: 'translateX(-50%) rotate(-2deg)', offset: 0.83, easing: 'cubic-bezier(.35,0,.4,1)' },
      { transform: 'translateX(-50%) rotate(0deg)', offset: 1 }
    ], {
      duration: 1280,
      easing: 'linear'
    });
  }

  function handleReelStop(index) {
    audio.reelStop(index);
    bumpMachine();
  }

  function centerOf(element) {
    const rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  function buildReels() {
    reels.forEach((reel, index) => {
      reel.build(reelSymbols[index], 0);
      reel.root.dataset.value = reelSymbols[index][0].code;
    });
    if (els.reelWindow) els.reelWindow.setAttribute('aria-label', 'Three reels, ready to draw');
  }

  /* ---------- the draw ---------- */

  async function drawCard() {
    if (state.busy || state.overlayOpen || state.closing) return;
    state.busy = true;
    state.booted = true;
    ensureAudio();

    const card = deck.draw();
    if (deck.reshuffled) RD.toast('Deck complete — ' + RD.TOTAL + ' fresh cards shuffled.');
    state.card = card;

    const reduce = RD.reduceMotion.matches;
    const suffix = card.id.slice(1);
    const questionNumber = Number(suffix);
    const targets = [Q_REEL_INDEX, Math.floor(questionNumber / 10), questionNumber % 10];

    els.jewel.classList.remove('is-pulsing');
    setDrawEnabled(false);
    setPrompt('The house is thinking…', true);
    els.machine.classList.add('is-busy', 'is-levering', 'is-drawing');
    pullLever(reduce);
    els.console.classList.add('is-live');
    els.reelWindow.setAttribute('aria-label', 'Reels spinning');
    audio.lever();
    RD.announce('Drawing a card.');

    let stopMotor = () => {};

    try {
      if (!reduce) stopMotor = audio.startMotor();
      await RD.wait(reduce ? 80 : 340);

      const spins = reels.map((reel, index) => new Promise(resolve => {
        window.setTimeout(async () => {
          await reel.spinTo(targets[index], {
            startDelay: 0,
            freeDuration: reduce ? 160 : 800,
            baseSpeed: reduce ? 1050 : 2700
          });
          const symbol = reelSymbols[index][targets[index]];
          if (symbol) reel.root.dataset.value = symbol.code;
          resolve();
        }, reduce ? index * 55 : index * 135);
      }));

      await Promise.all(spins);
      stopMotor();
      stopMotor = () => {};

      if (!reduce) {
        const windowPoint = centerOf(els.reelWindow);
        confetti.burst(windowPoint.x, windowPoint.y, {
          count: 110,
          speedMin: 240,
          speedMax: 760,
          lifeMin: 0.7,
          lifeMax: 1.15,
          upward: 260
        });
      }

      els.machine.classList.remove('is-drawing');
      els.console.classList.remove('is-live');
      els.dispenser.classList.add('is-ready');
      els.reelWindow.setAttribute('aria-label', 'Reels show Q ' + suffix[0] + ' ' + suffix[1]);
      setPrompt('A card is ready', true);

      await RD.wait(reduce ? 50 : 220);

      const mouth = els.dispenser.querySelector('.dispenser__mouth');
      if (mouth && !reduce) {
        const point = centerOf(mouth);
        confetti.burst(point.x, point.y - 4, {
          count: 30,
          speedMin: 180,
          speedMax: 480,
          lifeMin: 0.45,
          lifeMax: 0.8,
          upward: 180
        });
      }

      openCard(card);
      RD.announce('Card ' + card.id + ' drawn. ' + RD.CATS[card.cat].name + '.');
    } catch (error) {
      console.error('Draw failed', error);
      RD.toast('The machine jammed. Pull again.');
      setPrompt('The machine jammed — pull again');
      els.dispenser.classList.remove('is-ready');
    } finally {
      stopMotor();
      if (!state.overlayOpen) reels.forEach(reel => reel.cancel());
      els.machine.classList.remove('is-busy', 'is-levering', 'is-drawing');
      els.console.classList.remove('is-live');
      setDrawEnabled(true);
      state.busy = false;
    }
  }

  /* ---------- card rendering ---------- */

  function renderTurns(container, turns) {
    if (!turns || !turns.length) {
      container.hidden = true;
      container.replaceChildren();
      container.removeAttribute('aria-label');
      return;
    }
    container.hidden = false;
    container.replaceChildren();
    const label = document.createElement('span');
    label.className = 'turns__label';
    label.textContent = 'Turns';
    container.appendChild(label);
    turns.forEach(turn => {
      const chip = document.createElement('span');
      chip.className = 'turn';
      chip.textContent = turn;
      container.appendChild(chip);
    });
    container.setAttribute('aria-label', 'Source turns: ' + turns.join(', '));
  }

  function sourceLine(card) {
    const en = (card.source.en || '').trim();
    const ru = (card.source.ru || '').trim();
    if (!ru || ru === en) return en;
    return 'EN: ' + en + ' · RU: ' + ru;
  }

  function renderHint(node, hint) {
    node.replaceChildren();
    [['en', hint.en], ['ru', hint.ru]].forEach(([lang, text]) => {
      const row = document.createElement('span');
      row.className = 'hint-lang' + (lang === 'ru' ? ' hint-lang--ru' : '');
      row.lang = lang;
      const tag = document.createElement('span');
      tag.className = 'hint-lang__tag';
      tag.textContent = lang.toUpperCase();
      const copy = document.createElement('span');
      copy.className = 'hint-lang__text';
      copy.textContent = text;
      row.append(tag, copy);
      node.appendChild(row);
    });
  }

  function renderCard(card) {
    const cat = RD.CATS[card.cat];

    els.cardBadge.style.setProperty('--accent', cat.accent);
    RD.setIcon(els.cardBadgeIcon, cat.icon);
    els.cardBadgeText.textContent = card.topic.en;
    els.cardSerial.textContent = card.id;
    els.cardTheme.textContent = card.topic.ru;
    els.cardQuestionEn.textContent = card.question.en;
    els.cardQuestionRu.textContent = card.question.ru;
    renderTurns(els.cardTurns, card.turns);
    els.cardBasisText.textContent = sourceLine(card);

    els.hintTexts.forEach((node, index) => renderHint(node, card.hints[index]));

    els.answerBadgeText.textContent = 'Model answer';
    els.answerSerial.textContent = card.id;
    els.answerTitle.replaceChildren();
    const answerTopicEn = document.createElement('span');
    answerTopicEn.textContent = card.topic.en;
    const answerTopicDivider = document.createTextNode(' · ');
    const answerTopicRu = document.createElement('span');
    answerTopicRu.className = 'answer-title__ru';
    answerTopicRu.lang = 'ru';
    answerTopicRu.textContent = card.topic.ru;
    els.answerTitle.append(answerTopicEn, answerTopicDivider, answerTopicRu);
    els.answerEn.textContent = card.answer.en;
    els.answerRu.textContent = card.answer.ru;
    els.answerSourceText.textContent = sourceLine(card);
    if (card.turns.length) {
      els.answerTurns.textContent = card.turns.join(' · ');
      els.answerFooterNote.hidden = false;
    } else {
      els.answerTurns.textContent = '';
      els.answerFooterNote.hidden = true;
    }
  }

  /* ---------- scratch hints ---------- */

  function destroyScratches() {
    state.scratches.forEach(scratch => scratch.destroy());
    state.scratches = [];
  }

  function initScratches() {
    destroyScratches();
    const roots = $$('.scratch', els.overlay);
    state.scratches = roots.map((root, index) => new RD.Scratch(root, {
      index,
      onReveal: handleHintReveal,
      onScratch: () => audio.scratch()
    }));
  }

  function handleHintReveal(index, viaKeyboard) {
    audio.reveal();
    RD.announce('Hint ' + (index + 1) + ' revealed.');
    if (viaKeyboard) {
      const next = state.scratches.slice(index + 1).find(scratch => !scratch.revealed);
      window.setTimeout(() => {
        if (next) next.canvas.focus({ preventScroll: true });
        else els.flipButton.focus({ preventScroll: true });
      }, 40);
    }
  }

  /* ---------- overlay ---------- */

  function openCard(card) {
    window.clearTimeout(state.settleTimer);
    state.settleTimer = 0;
    state.overlayOpen = true;
    state.closing = false;
    state.flipped = false;
    state.card = card;
    state.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : els.lever;

    els.overlay.classList.remove('is-closing', 'is-flipped', 'is-settled');
    els.overlay.setAttribute('aria-labelledby', 'cardQuestionEn');
    els.overlay.dataset.card = card.id;
    els.faceFront.inert = false;
    els.faceFront.setAttribute('aria-hidden', 'false');
    els.faceBack.inert = true;
    els.faceBack.setAttribute('aria-hidden', 'true');

    renderCard(card);
    els.frontScroll.scrollTop = 0;
    els.backScroll.scrollTop = 0;
    els.cardShell.style.transform = '';
    els.cardShell.style.opacity = '';

    els.cardShell.getAnimations().forEach(animation => animation.cancel());
    const mouth = els.dispenser.querySelector('.dispenser__mouth');
    const slotBox = mouth.getBoundingClientRect();
    const shellBox = els.cardShell.getBoundingClientRect();
    const startX = slotBox.left + slotBox.width / 2 - (shellBox.left + shellBox.width / 2);
    const startY = slotBox.top + slotBox.height / 2 - (shellBox.top + shellBox.height / 2);
    const reduce = RD.reduceMotion.matches;

    if (reduce) {
      els.cardShell.style.opacity = '0';
    } else {
      els.cardShell.style.transform = 'translate(' + startX + 'px, ' + startY + 'px) scale(.06) rotateX(44deg) rotateZ(-2deg)';
      els.cardShell.style.opacity = '0';
    }

    els.overlay.inert = false;
    els.overlay.setAttribute('aria-hidden', 'false');
    els.overlay.classList.add('is-open');
    document.body.classList.add('is-locked');
    els.cardShell.focus({ preventScroll: true });

    initScratches();
    audio.whoosh(0.7, 0.09);

    if (!reduce) {
      confetti.burst(
        slotBox.left + slotBox.width / 2,
        slotBox.top + slotBox.height / 2,
        { count: 55, speedMin: 200, speedMax: 560, lifeMin: 0.9, lifeMax: 1.7, upward: 200 }
      );
    }

    if (reduce) {
      els.cardShell.style.opacity = '';
      els.overlay.classList.add('is-settled');
      audio.chime();
      return;
    }

    const animation = els.cardShell.animate([
      {
        transform: 'translate(' + startX + 'px, ' + startY + 'px) scale(.05) rotateX(48deg) rotateZ(-3deg)',
        opacity: 0,
        offset: 0,
        easing: 'cubic-bezier(.4, 0, .25, 1)'
      },
      {
        transform: 'translate(' + (startX * 0.52) + 'px, ' + (startY * 0.52) + 'px) scale(.38) rotateX(27deg) rotateZ(-1.4deg)',
        opacity: 1,
        offset: 0.36,
        easing: 'cubic-bezier(.25, .6, .25, 1)'
      },
      {
        transform: 'translate(' + (startX * 0.07) + 'px, ' + (startY * 0.07) + 'px) scale(1.018) rotateX(2deg) rotateZ(.15deg)',
        opacity: 1,
        offset: 0.8,
        easing: 'cubic-bezier(.2, .8, .3, 1)'
      },
      {
        transform: 'translate(0, 0) scale(1) rotateX(0) rotateZ(0)',
        opacity: 1,
        offset: 1
      }
    ], {
      duration: 1150,
      easing: 'linear'
    });

    const settle = () => {
      if (!state.overlayOpen || state.closing) return;
      window.clearTimeout(state.settleTimer);
      state.settleTimer = 0;
      els.overlay.classList.add('is-settled');
    };
    window.clearTimeout(state.settleTimer);
    state.settleTimer = window.setTimeout(settle, 1600);

    animation.finished.then(() => {
      els.cardShell.style.transform = '';
      els.cardShell.style.opacity = '';
      settle();
      audio.chime();
    }).catch(() => {
      settle();
    });
  }

  function closeOverlay(options = {}) {
    const { drawAgain = false } = options;
    if (!state.overlayOpen || state.closing) return;
    state.closing = true;
    window.clearTimeout(state.settleTimer);
    state.settleTimer = 0;
    els.cardShell.getAnimations().forEach(animation => animation.cancel());
    els.cardShell.style.transform = '';
    els.cardShell.style.opacity = '';
    els.overlay.classList.add('is-closing');
    els.overlay.classList.remove('is-settled');

    const finalize = () => {
      if (els.overlay.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      els.overlay.classList.remove('is-open', 'is-closing', 'is-flipped');
      els.overlay.setAttribute('aria-hidden', 'true');
      els.overlay.inert = true;
      els.overlay.removeAttribute('data-card');
      document.body.classList.remove('is-locked');
      destroyScratches();
      state.overlayOpen = false;
      state.closing = false;
      state.flipped = false;
      state.card = null;
      els.faceFront.inert = false;
      els.faceFront.setAttribute('aria-hidden', 'false');
      els.faceBack.inert = true;
      els.faceBack.setAttribute('aria-hidden', 'true');
      els.overlay.setAttribute('aria-labelledby', 'cardQuestionEn');
      els.dispenser.classList.remove('is-ready');
      els.jewel.classList.add('is-pulsing');
      refreshPrompt();

      if (drawAgain) {
        window.setTimeout(() => drawCard(), 130);
      } else {
        const target = state.lastFocus && document.contains(state.lastFocus) ? state.lastFocus : els.lever;
        if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
      }
    };

    if (RD.reduceMotion.matches) finalize();
    else window.setTimeout(finalize, 250);
  }

  function flipToAnswer() {
    if (!state.overlayOpen || state.flipped) return;
    state.flipped = true;
    audio.flip();
    els.faceBack.inert = false;
    els.faceBack.setAttribute('aria-hidden', 'false');
    els.overlay.classList.add('is-flipped');
    els.overlay.setAttribute('aria-labelledby', 'answerTitle');
    els.flipBack.focus({ preventScroll: true });
    els.faceFront.inert = true;
    els.faceFront.setAttribute('aria-hidden', 'true');
  }

  function flipToQuestion() {
    if (!state.overlayOpen || !state.flipped) return;
    state.flipped = false;
    audio.flip();
    els.faceFront.inert = false;
    els.faceFront.setAttribute('aria-hidden', 'false');
    els.overlay.classList.remove('is-flipped');
    els.overlay.setAttribute('aria-labelledby', 'cardQuestionEn');
    els.flipButton.focus({ preventScroll: true });
    els.faceBack.inert = true;
    els.faceBack.setAttribute('aria-hidden', 'true');
  }

  /* ---------- focus trap ---------- */

  function focusableInOverlay() {
    const selector = 'button:not([disabled]), [href], canvas[tabindex="0"], [tabindex]:not([tabindex="-1"])';
    return $$(selector, els.overlay).filter(node => {
      if (node.closest('[inert]')) return false;
      if (node.getAttribute('aria-hidden') === 'true') return false;
      return node.offsetParent !== null;
    });
  }

  function trapFocus(event) {
    const list = focusableInOverlay();
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || !els.overlay.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !els.overlay.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- motes ---------- */

  function buildMotes() {
    if (!els.motes || RD.reduceMotion.matches) return;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 16; i += 1) {
      const mote = document.createElement('span');
      mote.className = 'mote';
      const size = 1.4 + Math.random() * 2.8;
      mote.style.setProperty('--size', size.toFixed(1) + 'px');
      mote.style.left = (Math.random() * 100).toFixed(2) + '%';
      mote.style.top = (55 + Math.random() * 48).toFixed(2) + '%';
      mote.style.setProperty('--dur', (17 + Math.random() * 19).toFixed(1) + 's');
      mote.style.setProperty('--delay', (-Math.random() * 32).toFixed(1) + 's');
      mote.style.setProperty('--drift', (Math.random() * 40 - 20).toFixed(1) + 'px');
      mote.style.setProperty('--op', (0.12 + Math.random() * 0.3).toFixed(2));
      mote.style.setProperty('--blur', (Math.random() * 1.2 + 0.2).toFixed(2) + 'px');
      fragment.appendChild(mote);
    }
    els.motes.appendChild(fragment);
  }

  /* ---------- deck reset ---------- */

  let resetArmedUntil = 0;

  function armReset() {
    const now = Date.now();
    if (now < resetArmedUntil) {
      resetArmedUntil = 0;
      els.resetButton.classList.remove('is-armed');
      els.resetButton.dataset.tip = 'Reset deck';
      els.resetButton.setAttribute('aria-label', 'Reset the deck');
      deck.reset();
      reels.forEach((reel, index) => {
        reel.snapTo(0);
        reel.root.dataset.value = reelSymbols[index][0].code;
      });
      if (els.reelWindow) els.reelWindow.setAttribute('aria-label', 'Three reels, ready to draw');
      els.dispenser.classList.remove('is-ready');
      refreshPrompt();
      RD.toast('Deck reshuffled — ' + RD.TOTAL + ' cards back in the machine.');
      return;
    }

    resetArmedUntil = now + 2600;
    els.resetButton.classList.add('is-armed');
    els.resetButton.dataset.tip = 'Click again to reset';
    els.resetButton.setAttribute('aria-label', 'Click again to reset the deck');
    RD.toast('Click again to reset the deck.', 2200);

    window.setTimeout(() => {
      if (Date.now() >= resetArmedUntil) {
        els.resetButton.classList.remove('is-armed');
        els.resetButton.dataset.tip = 'Reset deck';
        els.resetButton.setAttribute('aria-label', 'Reset the deck');
      }
    }, 2700);
  }

  /* ---------- events ---------- */

  els.lever.addEventListener('click', () => drawCard());
  els.jewel.addEventListener('click', () => drawCard());
  els.closeButton.addEventListener('click', () => closeOverlay());
  els.overlayBackdrop.addEventListener('click', () => closeOverlay());
  els.flipButton.addEventListener('click', () => flipToAnswer());
  els.flipBack.addEventListener('click', () => flipToQuestion());
  els.nextFront.addEventListener('click', () => closeOverlay({ drawAgain: true }));
  els.nextBack.addEventListener('click', () => closeOverlay({ drawAgain: true }));
  els.soundButton.addEventListener('click', toggleSound);
  els.resetButton.addEventListener('click', () => {
    if (state.busy || state.overlayOpen) return;
    armReset();
  });

  els.machine.addEventListener('animationend', event => {
    if (event.animationName === 'cabinetLean') els.machine.classList.remove('is-levering');
    if (event.animationName === 'cabinetBump') els.machine.classList.remove('is-bumping');
  });

  document.addEventListener('keydown', event => {
    if (state.overlayOpen) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeOverlay();
        return;
      }
      if (event.key === 'Tab') trapFocus(event);
      return;
    }

    if (event.defaultPrevented) return;
    if (event.code !== 'Space' && event.key !== 'Enter') return;
    const target = event.target;
    if (target instanceof Element && target.closest('button, a, input, textarea, select, [contenteditable="true"], dialog')) return;
    if (els.guide.open) return;
    event.preventDefault();
    drawCard();
  });

  /* ---------- field guide ---------- */

  function openGuide() {
    if (state.busy) {
      RD.toast('Let the reels stop first.');
      return;
    }
    if (state.overlayOpen) return;
    document.body.classList.add('is-locked');
    els.guide.showModal();
  }

  els.guideButton.addEventListener('click', openGuide);
  els.guideClose.addEventListener('click', () => els.guide.close());
  els.guideCta.addEventListener('click', () => els.guide.close());
  els.guide.addEventListener('cancel', () => {
    document.body.classList.remove('is-locked');
  });
  els.guide.addEventListener('close', () => {
    document.body.classList.remove('is-locked');
    els.guideButton.focus({ preventScroll: true });
  });
  els.guide.addEventListener('click', event => {
    if (event.target === els.guide) els.guide.close();
  });

  /* ---------- resize ---------- */

  const handleResize = RD.debounce(() => {
    if (!state.busy) reels.forEach(reel => reel.reflow());
    state.scratches.forEach(scratch => scratch.onResize());
  }, 180);

  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener('orientationchange', () => window.setTimeout(handleResize, 260), { passive: true });

  /* ---------- boot ---------- */

  function renderBankMeta() {
    if (els.deckTotal) els.deckTotal.textContent = String(RD.TOTAL);
    if (els.deckPlate) els.deckPlate.textContent = 'Question deck · ' + RD.TOTAL + ' cards';
    if (els.guideBankTitle) {
      els.guideBankTitle.textContent = RD.BANK.title.en + '\n' + RD.BANK.title.ru;
    }
    if (els.guideBankSource) {
      els.guideBankSource.textContent = RD.BANK.source.en + '\n' + RD.BANK.source.ru;
    }
    if (els.guideBankNote) {
      els.guideBankNote.textContent = RD.BANK.note.en + '\n' + RD.BANK.note.ru;
    }
  }

  buildReels();
  buildMotes();
  applySoundUi();
  renderBankMeta();
  state.booted = true;
  refreshPrompt();

  document.documentElement.classList.add('is-ready');
  document.body.dataset.ready = 'true';
})();
