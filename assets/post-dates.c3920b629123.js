'use strict';

// 公開日時はすべて日本時間。静的なページでも、閲覧日が変われば日付表示に戻す。
document.addEventListener('DOMContentLoaded', () => {
  const times = document.querySelectorAll('time.post-date, .post-link time');
  const day = 24 * 60 * 60 * 1000;
  const offset = 9 * 60 * 60 * 1000;
  let timer;

  function update() {
    clearTimeout(timer);
    const now = Date.now() + offset;
    const today = new Date(now).toISOString().slice(0, 10);
    let needsUpdate = false;
    for (const time of times) {
      const date = time.dateTime.slice(0, 10);
      // カレンダー画像を残し、末尾のテキストだけを切り替える。
      time.lastChild.nodeValue = date === today ? time.dateTime.slice(11, 16) : date.replaceAll('-', '.');
      if (date >= today) needsUpdate = true;
    }
    if (needsUpdate) timer = setTimeout(update, day - now % day);
  }

  update();
  window.addEventListener('pageshow', event => {
    if (event.persisted) update();
  });
});