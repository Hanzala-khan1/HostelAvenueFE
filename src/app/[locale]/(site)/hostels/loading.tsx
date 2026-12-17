import { HostelCardSkeleton } from '@/components/features/hostel/hostel-card';
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-5 h-11 w-72 max-w-full sm:h-14" />
      <Skeleton className="mt-4 h-5 w-96 max-w-full" />
      <Skeleton className="mt-8 mb-6 h-14 w-full rounded-[var(--radius-card)]" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <HostelCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
