export default function Loading() {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14"
    >
      <section className="border-primary border-l-4 pl-5" aria-live="polite">
        <h1 className="text-2xl font-semibold tracking-tight">
          Loading electricity bills
        </h1>
        <p className="text-muted-foreground mt-2">
          Retrieving the latest family bill information…
        </p>
      </section>
    </main>
  );
}
