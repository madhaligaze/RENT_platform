import { Reveal, RevealText } from "../motion/Reveal";

export function Steps({ title, steps }: { title: string; steps: { title: string; text: string }[] }) {
  return (
    <section id="how" data-tone="concrete" className="gutter scroll-mt-[var(--header-h)] bg-paper py-20 lg:py-32">
      <div className="grid gap-10 lg:grid-cols-12">
        <RevealText as="h2" className="t-h2 text-balance lg:col-span-4">
          {title}
        </RevealText>
        <Reveal as="ol" className="lg:col-span-8">
          {steps.map((s, i) => (
            <li key={i} data-stagger className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-t border-line py-7 first:border-t-0 first:pt-0 md:grid-cols-[auto_1fr_1.2fr] md:gap-x-10 lg:py-9">
              <span className="t-label grid size-12 place-items-center rounded-full bg-ink text-concrete lg:size-14">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="t-h3 self-center">{s.title}</h3>
              <p className="col-start-2 text-ink-2 md:col-start-3 md:row-start-1 md:self-center">{s.text}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
