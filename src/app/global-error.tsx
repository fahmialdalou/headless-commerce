'use client';

import './globals.css';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <main className="mx-auto max-w-2xl px-6 py-24 text-center">
          <h1 className="font-serif text-4xl">Something went wrong</h1>
          <p lang="de" className="text-ink/70 mt-2">
            Etwas ist schiefgelaufen
          </p>
          <button type="button" onClick={reset} className="mt-8 underline">
            Try again · Erneut versuchen
          </button>
        </main>
      </body>
    </html>
  );
}
