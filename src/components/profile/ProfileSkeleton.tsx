import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

export function ProfileSkeleton() {
  return (
    <div className="px-4 pb-24 space-y-5">
      {/* Avatar skeleton */}
      <div className="flex flex-col items-center gap-3 py-6">
        <Skeleton className="h-24 w-24 rounded-full" />
        <Skeleton className="h-4 w-20" />
      </div>

      {/* Form sections */}
      {[1, 2, 3].map((i) => (
        <Card key={i} className="p-4 space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </Card>
      ))}
    </div>
  );
}
