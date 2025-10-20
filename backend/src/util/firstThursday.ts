export function firstThursdayAt1900UTC(year: number, month: number): Date {
  // month: 1-12
  const d = new Date(Date.UTC(year, month - 1, 1, 19, 0, 0));
  const day = d.getUTCDay(); // 0=Sun ... 4=Thu
  const offset = (4 - day + 7) % 7;
  d.setUTCDate(1 + offset);
  return d;
}
