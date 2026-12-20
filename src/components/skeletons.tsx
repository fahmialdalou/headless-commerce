export function ProductSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-10" aria-busy="true">
      <div className="grid gap-10 md:grid-cols-[3fr_2fr] lg:gap-16">
        <div className="bg-sand aspect-[4/5] animate-pulse" />
        <div className="space-y-4">
          <div className="bg-sand h-4 w-24" />
          <div className="bg-sand h-10 w-3/4" />
          <div className="bg-sand h-6 w-20" />
          <div className="bg-sand mt-8 h-14 w-full" />
        </div>
      </div>
    </div>
  );
}

export function CollectionSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12" aria-busy="true">
      <div className="bg-sand mb-10 h-12 w-64" />
      <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <li key={index} className="bg-sand aspect-[4/5] animate-pulse" />
        ))}
      </ul>
    </div>
  );
}
