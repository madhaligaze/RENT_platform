import { Golos_Text } from "next/font/google";

/**
 * Одна гарнитура на весь сайт: неогротеск Golos Text.
 * Откуда: ведущий референс Freitag (refero) держит всё на одном швейцарском гротеске Akkurat
 * весом 400; Golos ближайший к нему свободный шрифт с полным казахским набором
 * (ә ғ қ ң ө ұ ү һ і, подмножество cyrillic-ext). Подробно: docs/design-references.md.
 */
export const golos = Golos_Text({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-golos",
  display: "swap",
});

export const fontVars = golos.variable;
