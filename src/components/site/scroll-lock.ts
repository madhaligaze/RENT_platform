"use client";

/**
 * Блокировка прокрутки под модальным окном. Счётчик нужен, потому что окна вкладываются:
 * форма заявки открывается поверх мобильного меню, и закрытие одного не должно
 * возвращать прокрутку, пока открыто второе.
 */
let locks = 0;

export function lockScroll(): () => void {
  locks += 1;
  document.documentElement.style.overflow = "hidden";
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks = Math.max(0, locks - 1);
    if (locks === 0) document.documentElement.style.overflow = "";
  };
}

/** Метка на <html>: внизу экрана фиксированная панель, странице нужен отступ снизу. */
export function markBottomBar(): () => void {
  document.documentElement.classList.add("has-bottom-bar");
  return () => document.documentElement.classList.remove("has-bottom-bar");
}
