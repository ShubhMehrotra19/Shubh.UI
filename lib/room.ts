/** Height for a sample whose popup needs somewhere to open, in pixels. */
const rooms: Record<string, number> = {
  menu: 340, "command-menu": 460, select: 360, combobox: 440, "date-picker": 500,
  dialog: 400, drawer: 460, popover: 340, tooltip: 180, toast: 300, "data-table": 420,
  "context-menu": 320, menubar: 300, autocomplete: 420, "date-range-picker": 540, "alert-dialog": 360, "hover-card": 260,
  "navigation-menu": 360, orbit: 470, "animated-list": 400, reveal: 260, "line-draw": 320,
};

export const roomFor = (name: string) => rooms[name] ?? 160;
