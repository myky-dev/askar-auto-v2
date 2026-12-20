"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CarDetailView } from "@/components/CarDetailView";

function LotContent() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  return <CarDetailView id={id} />;
}

export default function DynamicLotPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1360px] mx-auto px-4 pt-6">
          <div className="h-[420px] rounded-[26px] bg-black/5 dark:bg-white/5 animate-pulse" />
        </div>
      }
    >
      <LotContent />
    </Suspense>
  );
}
