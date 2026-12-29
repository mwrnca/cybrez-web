/** The orders this phone sent today, so a guest can find them again. */
const KEY = "cybrez-guest-orders";
const KEEP = 12 * 60 * 60 * 1000;

interface Saved {
  place: string;
  token: string;
  number: number;
  at: number;
}

function all(): Saved[] {
  try {
    const saved: Saved[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return saved.filter((order) => Date.now() - order.at < KEEP);
  } catch {
    return [];
  }
}

export function recentOrders(place: string): Saved[] {
  return all().filter((order) => order.place === place);
}

export function rememberOrder(place: string, token: string, number: number) {
  try {
    const rest = all().filter((order) => order.token !== token);
    localStorage.setItem(
      KEY,
      JSON.stringify([{ place, token, number, at: Date.now() }, ...rest]),
    );
  } catch {
    // Without storage, the page of the order itself still works.
  }
}
