export function Icon({
  name = "arrow",
}: {
  name?: "arrow" | "menu" | "close" | "mail" | "pin" | "check" | "search" | "upload";
}) {
  const d = {
    arrow: "M5 12h14m-6-6 6 6-6 6",
    menu: "M4 7h16M4 12h16M4 17h16",
    close: "m6 6 12 12M18 6 6 18",
    mail: "M3 6h18v13H3zM4 7l8 6 8-6",
    pin: "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-8-2v4",
    check: "m5 12 4 4L19 6",
    search: "M18 18l4 4m-3-11a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    upload: "M12 16V4m-5 5 5-5 5 5M4 18v2h16v-2",
  }[name];
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d={d} />
    </svg>
  );
}
