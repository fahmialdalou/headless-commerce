import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = { title: 'Page not found · Velorn', robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="bg-paper text-ink font-sans">
        <main className="mx-auto max-w-2xl px-6 py-24 text-center">
          <h1 className="font-serif text-4xl">Page not found</h1>
          <p lang="de" className="text-ink/70 mt-2">
            Seite nicht gefunden
          </p>
          <Link href="/" className="mt-8 inline-block underline">
            Velorn
          </Link>
        </main>
      </body>
    </html>
  );
}
