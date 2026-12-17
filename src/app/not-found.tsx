import Link from 'next/link';

import './globals.css';

/** Requests outside any locale (rare — middleware adds one). */
export default function RootNotFound() {
  return (
    <html lang="en">
      <body className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <h1 className="text-h2">404</h1>
          <Link href="/" className="text-primary-text mt-4 inline-block underline">
            Hostel Avenue
          </Link>
        </div>
      </body>
    </html>
  );
}
