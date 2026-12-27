import dayjs from "dayjs";

/** 2026-12-27, in the user's own time zone. */
export function dayKey(value: string | Date): string {
  return dayjs(value).format("YYYY-MM-DD");
}

/** For <input type="datetime-local">. */
export function toLocalInput(value: string | null | undefined): string {
  return value ? dayjs(value).format("YYYY-MM-DDTHH:mm") : "";
}

/** From <input type="datetime-local"> to an exact moment for the server. */
export function fromLocalInput(value: string): string {
  return new Date(value).toISOString();
}

export function formatDay(value: string): string {
  return dayjs(value).format("ddd D MMM YYYY");
}

export function formatMoment(value: string): string {
  return dayjs(value).format("ddd D MMM, HH:mm");
}

/** Every day in the weeks that cover this month, starting on Monday. */
export function monthDays(month: string): string[] {
  const first = dayjs(`${month}-01`);
  const start = first.subtract((first.day() + 6) % 7, "day");
  const last = first.endOf("month");
  const total = Math.ceil((last.diff(start, "day") + 1) / 7) * 7;
  return Array.from({ length: total }, (_, index) =>
    start.add(index, "day").format("YYYY-MM-DD"),
  );
}
