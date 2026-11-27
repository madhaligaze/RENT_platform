"use client";

/** Если бэкенд недоступен или упал - спокойная страница вместо белого экрана. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section data-tone="stage" className="on-stage gutter flex min-h-svh flex-col justify-end bg-stage pb-16 pt-[var(--header-h)] text-white">
      <p className="t-label mb-6 opacity-50">503</p>
      <h1 className="t-h1 max-w-[14ch]">Сайт обновляется</h1>
      <p className="t-lead mt-6 max-w-[40ch] opacity-70">Попробуйте через минуту. Бір минуттан кейін қайталаңыз. Please try again in a minute.</p>
      <button type="button" onClick={reset} className="pill pill-light mt-10 self-start">
        Обновить
      </button>
    </section>
  );
}
