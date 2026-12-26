"use client";

import { useState, type FormEvent } from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { CommandMenu } from "@/registry/ui/command-menu";
import { DataTable, type Column } from "@/registry/ui/data-table";
import { DatePicker } from "@/registry/ui/date-picker";
import { Dialog, DialogClose, DialogContent } from "@/registry/ui/dialog";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/registry/ui/menu";
import { Select } from "@/registry/ui/select";
import { Slider } from "@/registry/ui/slider";
import { Switch } from "@/registry/ui/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/ui/tabs";
import { toast, Toaster } from "@/registry/ui/toast";

type Booking = { id: number; telescope: string; date: string; people: number; status: "Confirmed" | "Waiting" };

const telescopes = [
  { value: "Refractor", label: "Refractor", hint: "Best for the Moon and planets" },
  { value: "Reflector", label: "Reflector", hint: "Best for galaxies" },
  { value: "Solar", label: "Solar", hint: "Daytime only" },
];

const start: Booking[] = [
  { id: 1, telescope: "Refractor", date: "2027-01-08", people: 4, status: "Confirmed" },
  { id: 2, telescope: "Reflector", date: "2027-01-15", people: 2, status: "Waiting" },
  { id: 3, telescope: "Solar", date: "2027-02-02", people: 12, status: "Confirmed" },
];

const inWords = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** A small booking screen in which everything works, made only of Crescent. */
export function Bookings() {
  const [bookings, setBookings] = useState(start);
  const [errors, setErrors] = useState<{ telescope?: string; date?: string }>({});
  const [removing, setRemoving] = useState<Booking | null>(null);
  const [searching, setSearching] = useState(false);

  function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const telescope = String(data.get("telescope") ?? "");
    const date = String(data.get("date") ?? "");
    const found = { telescope: telescope ? undefined : "Choose a telescope.", date: date ? undefined : "Choose a night." };
    setErrors(found);
    if (found.telescope || found.date) return;
    setBookings((all) => [{ id: Date.now(), telescope, date, people: Number(data.get("people")), status: "Waiting" }, ...all]);
    form.reset();
    toast({ title: "Night booked", description: `${telescope}, ${inWords(date)}`, tone: "success" });
  }

  function cancel(booking: Booking) {
    const before = bookings;
    setBookings(before.filter((item) => item.id !== booking.id));
    toast({ title: "Booking cancelled", action: { label: "Undo", onClick: () => setBookings(before) } });
  }

  const columns: Column<Booking>[] = [
    { key: "telescope", header: "Telescope", value: (row) => row.telescope },
    { key: "date", header: "Night", value: (row) => row.date, cell: (row) => <span className="whitespace-nowrap">{inWords(row.date)}</span> },
    { key: "people", header: "People", value: (row) => row.people, align: "end" },
    { key: "status", header: "Status", value: (row) => row.status, cell: (row) => <Badge tone={row.status === "Confirmed" ? "soft" : "gold"}>{row.status}</Badge> },
    {
      key: "actions",
      header: "Actions",
      sortable: false,
      value: () => "",
      cell: (row) => (
        <Menu>
          <MenuTrigger render={<Button size="sm" variant="ghost" aria-label={`Change ${row.telescope}, ${inWords(row.date)}`} />}>Change</MenuTrigger>
          <MenuContent align="end">
            <MenuItem
              disabled={row.status === "Confirmed"}
              onClick={() => setBookings((all) => all.map((item) => (item.id === row.id ? { ...item, status: "Confirmed" } : item)))}
            >
              Confirm
            </MenuItem>
            <MenuItem tone="danger" onClick={() => setRemoving(row)}>Cancel booking</MenuItem>
          </MenuContent>
        </Menu>
      ),
    },
  ];

  return (
    <main className="mx-auto max-w-6xl p-5 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Hill Observatory</h1>
        <Button variant="secondary" onClick={() => setSearching(true)}>Search</Button>
      </header>

      <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <form noValidate onSubmit={book} aria-label="Book a night" className="flex flex-col gap-5">
          <Select label="Telescope" name="telescope" options={telescopes} error={errors.telescope} required />
          <DatePicker label="Night" name="date" error={errors.date} required />
          <Slider label="People" name="people" min={1} max={12} defaultValue={3} />
          <Checkbox label="We need a guide" name="guide" />
          <Button type="submit" className="mt-1">Book the night</Button>
        </form>

        <Tabs defaultValue="bookings" className="min-w-0">
          <TabsList aria-label="Observatory" className="-ml-4">
            <TabsTab value="bookings">Bookings</TabsTab>
            <TabsTab value="alerts">Alerts</TabsTab>
          </TabsList>
          <TabsPanel value="bookings">
            <DataTable label="Bookings" columns={columns} rows={bookings} getRowId={(row) => String(row.id)} pageSize={5} emptyText="No nights booked yet." />
          </TabsPanel>
          <TabsPanel value="alerts" className="flex flex-col gap-4">
            <Switch label="Tell me if clouds are coming" defaultChecked />
            <Switch label="Tell me about meteor showers" />
          </TabsPanel>
        </Tabs>
      </div>

      <Dialog open={removing !== null} onOpenChange={(open) => !open && setRemoving(null)}>
        <DialogContent title="Cancel this booking?" description={removing ? `${removing.telescope}, ${inWords(removing.date)}, for ${removing.people} people.` : ""}>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <DialogClose render={<Button variant="ghost" />}>Keep it</DialogClose>
            <DialogClose render={<Button variant="danger" />} onClick={() => removing && cancel(removing)}>Cancel booking</DialogClose>
          </div>
        </DialogContent>
      </Dialog>

      <CommandMenu
        open={searching}
        onOpenChange={setSearching}
        placeholder="Search bookings"
        commands={[
          { id: "confirm", label: "Confirm every booking", group: "Actions", onSelect: () => setBookings((all) => all.map((item) => ({ ...item, status: "Confirmed" }))) },
          { id: "restore", label: "Bring back the sample bookings", group: "Actions", keywords: ["reset"], onSelect: () => setBookings(start) },
          ...bookings.map((item) => ({ id: String(item.id), label: `${item.telescope}, ${inWords(item.date)}`, group: "Bookings", onSelect: () => setRemoving(item) })),
        ]}
      />
      <Toaster />
    </main>
  );
}
