// Text check (DEC-52, CR-05): a reworded answer is accepted only if it adds no number and no
// stock or promise words that the approved facts do not contain. Otherwise the template is used.
const digits = (s: string) => s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
const RISKY = ["موجود", "رزرو", "تضمین", "رایگان", "تخفیف", "قسط", "در محل", "فوری", "امروز"];

export function verifyComposed(composed: string, facts: string): boolean {
  const c = digits(composed).trim();
  const f = digits(facts);
  if (!c || c.length > f.length * 2 + 200) return false;
  for (const n of c.match(/\d+([.,/]\d+)*/g) ?? []) if (!f.includes(n)) return false;
  for (const w of RISKY) if (c.includes(w) && !f.includes(w)) return false;
  return true;
}
