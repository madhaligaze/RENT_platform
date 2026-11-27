/** Пока страница догружается при переходе — тонкая полоса прогресса в цвете «сцены». */
export default function Loading() {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-0.5 overflow-hidden" aria-busy="true" aria-label="Загрузка">
      <div className="h-full w-1/3 animate-[loading_1.1s_ease-in-out_infinite] bg-ink" />
      <div className="min-h-svh" />
    </div>
  );
}
