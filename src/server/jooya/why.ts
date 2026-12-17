import type { Item } from "./services";

// «چرا این؟» (Ava, Dec 16): a few honest words beside the best options, worked out only from what the services
// returned — price, rating, budget, order of distance. Nothing is said that the data does not show.
export type Prefs = { priority?: "price" | "quality"; shoeSize?: number; clothSize?: number };

export function reasons(items: Item[], o: { max?: number | null; priority?: Prefs["priority"]; from?: { lat: number; lng: number } }): Item[] {
  const priced = items.filter((x) => x.price);
  const rated = items.filter((x) => x.rating);
  const low = priced.length > 1 ? Math.min(...priced.map((x) => x.price!)) : null;
  const top = rated.length > 1 ? Math.max(...rated.map((x) => x.rating!)) : null;
  const d = (x: Item) => (o.from && x.lat && x.lng ? Math.hypot(x.lat - o.from.lat, (x.lng - o.from.lng) * 0.81) : null);
  const placed = items.filter((x) => d(x) !== null);
  const nearest = placed.length > 1 ? placed.reduce((a, b) => (d(a)! <= d(b)! ? a : b)) : null;
  const sorted = [...items];
  if (o.priority === "price") sorted.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  if (o.priority === "quality") sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  return sorted.map((x) => {
    const why = [
      low !== null && x.price === low ? "ارزان‌ترین گزینه" : "",
      top !== null && x.rating === top ? "بیشترین امتیاز" : "",
      o.max && x.price && x.price <= o.max ? "در بودجه‌ی شما" : "",
      x === nearest ? "نزدیک‌تر از بقیه" : "",
    ].filter(Boolean);
    return why.length ? { ...x, why } : x;
  });
}
