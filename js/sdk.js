'use strict';

/* ============================================================
   Обёртка над Yandex Games SDK v2.
   Если SDK недоступен (локальная разработка) — игра работает без него,
   реклама имитируется (демо-оверлей).
   ============================================================ */

function sdkTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    let done = false;
    const timer = setTimeout(() => { if (!done) { done = true; reject(new Error('timeout')); } }, ms);
    Promise.resolve(promise).then(
      (v) => { if (!done) { done = true; clearTimeout(timer); resolve(v); } },
      (e) => { if (!done) { done = true; clearTimeout(timer); reject(e); } }
    );
  });
}

const SDK = {
  ysdk: null,
  player: null,
  ok: false,
  lang: 'ru',
  _readyCalled: false,
  _gameplay: false,

  init() {
    return new Promise((resolve) => {
      if (typeof YaGames === 'undefined') {
        this.lang = (navigator.language || 'ru').toLowerCase().startsWith('ru') ? 'ru' : 'en';
        resolve(false);
        return;
      }
      let settled = false;
      const done = (v) => { if (!settled) { settled = true; resolve(v); } };
      // страховка: если SDK не ответил за 6 сек — стартуем без него
      const timer = setTimeout(() => done(false), 6000);

      YaGames.init().then((ysdk) => {
        clearTimeout(timer);
        this.ysdk = ysdk;
        this.ok = true;
        try {
          const l = (ysdk.environment.i18n.lang || 'ru').slice(0, 2).toLowerCase();
          this.lang = (l === 'ru') ? 'ru' : 'en';
        } catch (e) { this.lang = 'ru'; }
        try { ysdk.on('game_api_pause', () => {}); } catch (e) {}
        if (settled) {
          // boot уже получил false по таймауту — всё равно закрываем загрузку Яндекса
          // и дозагружаем облако/баннер, когда SDK наконец ответил
          this.loadingReady();
          this.gameplayStart();
          if (typeof this.onLateInit === 'function') {
            try { this.onLateInit(); } catch (e) { console.warn('[SDK] late init', e); }
          }
        }
        done(true);
      }).catch((err) => {
        clearTimeout(timer);
        console.warn('[SDK] init failed', err);
        this.lang = 'ru';
        done(false);
      });
    });
  },

  loadingReady() {
    if (this._readyCalled || !this.ysdk) return;
    this._readyCalled = true;
    try { this.ysdk.features.LoadingAPI.ready(); } catch (e) {}
  },

  gameplayStart() {
    if (!this.ysdk || this._gameplay) return;
    this._gameplay = true;
    try { this.ysdk.features.GameplayAPI.start(); } catch (e) {}
  },

  gameplayStop() {
    if (!this.ysdk || !this._gameplay) return;
    this._gameplay = false;
    try { this.ysdk.features.GameplayAPI.stop(); } catch (e) {}
  },

  /* ---------------- Игрок и облачное сохранение ---------------- */

  async playerInit() {
    if (!this.ok || !this.ysdk) return;
    try {
      this.player = await sdkTimeout(this.ysdk.getPlayer({ scopes: false }), 5000);
    } catch (e) { this.player = null; }
  },

  async cloudLoad() {
    if (!this.player) return null;
    try {
      const d = await sdkTimeout(this.player.getData(['save']), 5000);
      return (d && d.save) ? d.save : null;
    } catch (e) { return null; }
  },

  async cloudSave(state) {
    if (!this.player) return;
    try {
      // снимок состояния: пока идёт запрос, S продолжает меняться
      const data = JSON.parse(JSON.stringify(state));
      await this.player.setData({ save: data });
    } catch (e) { /* повторим при следующем сохранении */ }
  },

  /* ---------------- Реклама ---------------- */

  showRewarded() {
    return new Promise((resolve) => {
      if (!this.ok || !this.ysdk || !this.ysdk.adv) { this._fakeAd(resolve); return; }
      let rewarded = false, finished = false;
      const fin = (v) => { if (!finished) { finished = true; resolve(v); } };
      try {
        this.ysdk.adv.showRewardedVideo({
          callbacks: {
            onOpen: () => { this.gameplayStop(); },
            onRewarded: () => { rewarded = true; },
            onClose: () => { this.gameplayStart(); fin(rewarded); },
            onError: (e) => { console.warn('[SDK] rewarded error', e); this.gameplayStart(); fin(false); },
          },
        });
      } catch (e) { fin(false); }
      setTimeout(() => {
        if (!finished) {
          this.gameplayStart();
          fin(rewarded);
        }
      }, 180000);
    });
  },

  showInterstitial() {
    return new Promise((resolve) => {
      if (!this.ok || !this.ysdk || !this.ysdk.adv) { resolve(false); return; }
      let finished = false;
      const fin = () => { if (!finished) { finished = true; resolve(true); } };
      try {
        this.ysdk.adv.showFullscreenAdv({
          callbacks: {
            onOpen: () => { this.gameplayStop(); },
            onClose: () => { this.gameplayStart(); fin(); },
            onError: () => { this.gameplayStart(); fin(); },
          },
        });
      } catch (e) { fin(); }
      setTimeout(() => { this.gameplayStart(); fin(); }, 60000);
    });
  },

  showBanner() {
    if (!this.ok || !this.ysdk || !this.ysdk.adv) return;
    try {
      const p = this.ysdk.adv.showBannerAdv();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  },

  _fakeAd(resolve) {
    const el = document.getElementById('devad');
    if (el) el.classList.add('on');
    setTimeout(() => {
      if (el) el.classList.remove('on');
      resolve(true);
    }, 1400);
  },
};
