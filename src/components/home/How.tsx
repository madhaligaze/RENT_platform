import { Reveal, RevealText } from "../motion/Reveal";

/**
 * Условия работы. Раньше это были два блока: «манифест», где слова зажигались по одному
 * при прокрутке, и шаги с номерами в чёрных квадратах. Оба приёма узнаются как шаблон,
 * а содержание (без посредников, как проходит аренда) читается проще одним блоком.
 */
export function How({
  title,
  text,
  stepsTitle,
  steps,
}: {
  title: string;
  text: string;
  stepsTitle: string;
  steps: { title: string; text: string }[];
}) {
  return (
    <section id="how" data-tone="concrete" className="gutter bg-paper py-16 lg:py-24">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <RevealText as="h2" className="t-h2 max-w-[18ch] text-balance">
            {title}
          </RevealText>
          {text && (
            <Reveal as="p" className="t-lead mt-6 max-w-[42ch] text-ink-2">
              {text}
            </Reveal>
          )}
        </div>
        {steps.length > 0 && (
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="t-label mb-4 text-ink-3">{stepsTitle}</p>
            <Reveal as="ol" className="border-t border-line">
              {steps.map((s, i) => (
                <li key={i} data-stagger className="grid grid-cols-[2rem_1fr] gap-x-4 border-b border-line py-5 sm:grid-cols-[2rem_14rem_1fr] sm:gap-x-6">
                  <span className="t-num text-ink-3">{i + 1}</span>
                  <h3 className="font-medium">{s.title}</h3>
                  <p className="col-start-2 mt-1 text-ink-2 sm:col-start-3 sm:mt-0">{s.text}</p>
                </li>
              ))}
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
}
