/** Loading skeleton matching the dashboard layout (navy sidebar + workspace). */
export function ShellFallback() {
  return (
    <div className="min-h-dvh bg-mist" aria-busy="true" aria-label="Loading">
      <div className="fixed inset-y-0 left-0 hidden w-64 bg-navy-deep lg:block" />
      <div className="lg:pl-64">
        <div className="h-16 border-b border-line bg-white" />
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-8 sm:px-6">
          <div className="skeleton h-8 w-64" />
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-14 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
