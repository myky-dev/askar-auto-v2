import React, { Suspense } from "react";
import { CatalogView } from "@/components/CatalogView";

function CatalogFallback() {
  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-5 pt-4">
      <div className="h-8 w-56 rounded-full bg-black/5 dark:bg-white/5 animate-pulse" />
      <div className="mt-4 h-10 w-full max-w-[520px] rounded-full bg-black/5 dark:bg-white/5 animate-pulse" />
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-[360px] rounded-[26px] bg-white dark:bg-[#12141A] border border-black/5 dark:border-white/5 animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <CatalogView />
    </Suspense>
  );
}
