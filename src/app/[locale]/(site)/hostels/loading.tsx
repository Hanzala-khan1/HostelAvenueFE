import { HostelCardSkeleton } from '@/components/features/hostel/hostel-card';
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="mt-2 h-5 w-80 max-w-full" />
      <Skeleton className="mt-5 mb-6 h-14 w-full rounded-[var(--radius-card)]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <HostelCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
