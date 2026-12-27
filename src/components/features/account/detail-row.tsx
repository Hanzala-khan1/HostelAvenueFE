/** Label / value line inside a `<dl>` of an account card. */
export function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 text-end font-medium break-words">{value}</dd>
    </div>
  );
}
