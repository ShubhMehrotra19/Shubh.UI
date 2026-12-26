/** Height for a sample whose popup needs somewhere to open, in pixels. */
const rooms: Record<string, number> = {
  menu: 340, "command-menu": 460, select: 360, combobox: 440, "date-picker": 500,
  dialog: 400, drawer: 460, popover: 340, tooltip: 180, toast: 300, "data-table": 420,
};

export const roomFor = (name: string) => rooms[name] ?? 160;
