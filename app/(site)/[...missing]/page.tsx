import { notFound } from "next/navigation";

/** With two root layouts, unknown addresses have to be led to the site's own 404 page. */
export default function MissingPage() {
  notFound();
}
