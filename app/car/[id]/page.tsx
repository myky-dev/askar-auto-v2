import React from "react";
import { INITIAL_CARS } from "@/data/cars";
import { CarDetailView } from "@/components/CarDetailView";

export function generateStaticParams() {
  return INITIAL_CARS.map((car) => ({ id: car.id }));
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CarDetailView id={id} />;
}
