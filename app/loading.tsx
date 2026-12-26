export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-7xl animate-pulse px-5 py-24">
      <span className="sr-only">Loading</span>
      <div className="h-12 w-2/3 rounded-md bg-slate-200" />
      <div className="mt-6 h-5 w-1/2 rounded-md bg-slate-200" />
      <div className="mt-16 h-80 rounded-md bg-slate-100" />
    </div>
  );
}
