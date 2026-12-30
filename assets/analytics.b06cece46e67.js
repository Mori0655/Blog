'use strict';

(() => {
  const { site, page, measurementId } = document.currentScript.dataset;
  const base = new URL(site);
  // プレビューや別のGitHub Pagesサイトでは、設定の読み書きも外部通信もしない。
  if (base.protocol !== 'https:' || location.origin !== base.origin ||
      !location.pathname.startsWith(base.pathname)) return;

  const panel = document.getElementById('analytics');
  const status = panel.querySelector('[role="status"]');
  const buttons = panel.querySelectorAll('button');
  const key = 'analytics:' + base.pathname + measurementId;
  const disable = 'ga-disable-' + measurementId;
  let started = false;

  // 直前のページが404でも入力されたパスを渡さない。計測用の値だけを加工する。
  function referrerOrigin() {
    if (!document.referrer) return '';
    try {
      const url = new URL(document.referrer);
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.origin + '/';
    } catch {
      // 参照元を解釈できない場合にも元の文字列を使わない。
    }
    return '';
  }

  function start() {
    if (started || window[disable]) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    // URLの検索文字列や、404で入力された任意のパスをページ名に含めない。
    window.gtag('config', measurementId, {
      page_location: document.querySelector('link[rel="canonical"]')?.href || site + '404.html',
      page_referrer: referrerOrigin(),
      cookie_domain: base.hostname,
      cookie_path: base.pathname,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
  }

  function stop() {
    if (started) window[disable] = true;
    // 同じホストの別サイトを巻き込まないよう、発行時と同じパス・測定IDだけを対象にする。
    try {
      for (const name of ['_ga', '_ga_' + measurementId.slice(2)]) {
        const expired = name + '=; Max-Age=0; Path=' + base.pathname + '; Secure';
        document.cookie = expired;
        document.cookie = expired + '; Domain=' + base.hostname;
      }
    } catch {
      // ブラウザーがCookie操作を禁止していても計測の停止は続ける。
    }
  }

  function update(choice) {
    const allowed = choice === 'granted';
    if (choice === 'denied' || (!allowed && started)) stop();
    if (!allowed && started) {
      location.reload();
      return;
    }
    const decided = allowed || choice === 'denied';
    panel.hidden = decided && page !== 'privacy';
    status.textContent = decided ? (allowed ? '現在は許可しています。' : '現在は許可していません。') : '';
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.choice === choice));
    }
    if (allowed) start();
  }

  function sync() {
    let choice;
    try {
      choice = localStorage.getItem(key);
    } catch {
      // 保存できないブラウザーでは計測を開始しない。
      update('denied');
      status.textContent = '設定を読み込めないため、計測していません。';
      return;
    }
    update(choice);
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const choice = button.dataset.choice;
      try {
        localStorage.setItem(key, choice);
      } catch {
        if (choice === 'denied') {
          stop();
          // 保存済みの許可が残ったまま再読み込みして計測が再開するのを防ぐ。
          try { localStorage.removeItem(key); } catch { /* 保存領域にアクセスできない */ }
          status.textContent = 'このページの計測は停止しました。設定を保存できないため、ブラウザーで当サイトのデータを削除してください。';
          return;
        }
        status.textContent = '設定を保存できませんでした。';
        return;
      }
      update(choice);
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) sync();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) sync();
  });
  sync();
})();