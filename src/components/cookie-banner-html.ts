/** Разметка плашки и окна настройки. Состояние хранится в скрипте согласия. */
export const COOKIE_BANNER_HTML = `
  <section class="gb-cookie-bar" id="gb-cookie-bar" aria-label="Выбор cookie" hidden>
    <div class="container gb-cookie-bar__inner">
      <p>Аналитика и онлайн-чат включаются с вашего согласия.</p>
      <div class="gb-cookie-actions">
        <button type="button" class="gb-cookie-btn" data-cookie-action="reject">Отклонить</button>
        <button type="button" class="gb-cookie-btn" data-cookie-settings aria-haspopup="dialog">Настроить</button>
        <button type="button" class="gb-cookie-btn gb-cookie-btn--accent" data-cookie-action="accept">Принять</button>
      </div>
    </div>
  </section>
  <dialog class="gb-cookie-dialog" id="gb-cookie-settings" aria-labelledby="gb-cookie-title" aria-describedby="gb-cookie-description">
    <form method="dialog" class="gb-cookie-dialog__panel">
      <h2 id="gb-cookie-title">Настройки cookie</h2>
      <p id="gb-cookie-description">Необходимые cookie всегда включены. Они, в частности, запоминают ваш выбор.</p>
      <label class="gb-cookie-option">
        <input type="checkbox" name="analytics">
        <span><strong>Аналитика</strong><small>Яндекс Метрика и счётчики GeoBit. Для подсчёта уникальных просмотров в браузере сохраняется случайная метка для каждой статьи. При отключении аналитики эти метки удаляются.</small></span>
      </label>
      <label class="gb-cookie-option">
        <input type="checkbox" name="pref">
        <span><strong>Онлайн-чат</strong><small>Виджет для связи с GeoBit.</small></span>
      </label>
      <p>Если отключить уже включённый сервис, страница обновится.</p>
      <a href="/privacy-policy/" class="gb-cookie-policy">Политика обработки персональных данных</a>
      <div class="gb-cookie-actions">
        <button type="button" class="gb-cookie-btn" data-cookie-action="reject">Отклонить всё</button>
        <button type="button" class="gb-cookie-btn" data-cookie-action="cancel">Закрыть</button>
        <button type="submit" class="gb-cookie-btn gb-cookie-btn--accent">Сохранить</button>
      </div>
    </form>
  </dialog>
`
