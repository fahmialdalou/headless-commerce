'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-serif text-4xl">Something went wrong</h1>
      <p className="text-ink/70 mt-4">The shop could not load this page. / Die Seite konnte nicht geladen werden.</p>
      <button type="button" onClick={reset} className="mt-8 underline">
        Try again / Erneut versuchen
      </button>
    </div>
  );
}
