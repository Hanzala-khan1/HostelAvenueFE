/**
 * Root layout passes through: <html> / <body> are rendered by app/[locale]/layout.tsx so `lang`
 * and `dir` match the locale (next-intl pattern). app/not-found.tsx renders its own document.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
