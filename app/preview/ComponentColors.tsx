const colors = [
  { name: "Primary", use: "The main button", className: "bg-cr-primary text-cr-on-primary" },
  { name: "Gold", use: "Highlights and offers", className: "bg-cr-gold text-cr-on-gold" },
  { name: "Soft", use: "Other buttons", className: "bg-cr-soft text-cr-on-soft" },
  { name: "Ink", use: "Text", className: "bg-cr-ink text-cr-canvas" },
  { name: "Canvas", use: "Backgrounds", className: "bg-cr-canvas text-cr-ink" },
  { name: "Danger", use: "Errors and deleting", className: "bg-cr-danger text-cr-on-danger" },
];

/** The components' palette, which has nothing in common with the site's. */
export function ComponentColors() {
  return (
    <ul className="mt-14 grid grid-cols-2 overflow-hidden rounded-cr font-sample sm:grid-cols-3 lg:grid-cols-6">
      {colors.map(({ name, use, className }) => (
        <li key={name} className={`flex h-32 flex-col justify-end p-4 text-sm ${className}`}>
          <span className="font-semibold">{name}</span>
          <span>{use}</span>
        </li>
      ))}
    </ul>
  );
}
