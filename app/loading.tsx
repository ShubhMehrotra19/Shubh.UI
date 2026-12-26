export default function Loading() {
  return (
    <div role="status" className="mx-auto min-h-svh max-w-6xl px-5 py-24 sm:px-8">
      <span className="sr-only">Loading</span>
      <div className="h-12 w-2/3 rounded-cr bg-cr-subtle" />
      <div className="mt-6 h-5 w-1/2 rounded-cr bg-cr-subtle" />
      <div className="mt-16 h-80 rounded-cr bg-cr-subtle" />
    </div>
  );
}
