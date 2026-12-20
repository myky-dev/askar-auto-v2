import React from "react";
import type { Metadata } from "next";
import { INITIAL_CARS } from "@/data/cars";
import { CarDetailView } from "@/components/CarDetailView";

export function generateStaticParams() {
  return INITIAL_CARS.map((car) => ({ id: car.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const car = INITIAL_CARS.find((c) => c.id === id);
  if (!car) {
    return {
      title: "Автомобиль не найден | Askar Auto",
    };
  }
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const formattedPrice = `$${car.priceUsd.toLocaleString("en-US").replace(/,/g, " ")}`;
  const formattedMileage = `${car.mileageKm.toLocaleString("en-US").replace(/,/g, " ")} км`;
  const title = `${car.brand} ${car.model}, ${car.year} — ${formattedPrice} | Askar Auto`;
  const description = `${car.engineRu} · ${car.transmissionRu} · ${formattedMileage} · лот ${car.lot}. Официальный каталог Askar Auto (Бишкек • Ош).`;
  const ogImage = `${basePath}${car.images[0]}`;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      locale: "ru_RU",
      siteName: "Askar Auto",
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1280,
          height: 800,
          alt: `${car.brand} ${car.model} ${car.year}`,
        },
      ],
    },
  };
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const car = INITIAL_CARS.find((c) => c.id === id);
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

  const jsonLd = car
    ? {
        "@context": "https://schema.org",
        "@type": "Vehicle",
        name: `${car.brand} ${car.model} ${car.year}`,
        brand: { "@type": "Brand", name: car.brand },
        model: car.model,
        vehicleModelDate: car.year,
        vehicleIdentificationNumber: car.vin,
        color: car.colorRu,
        mileageFromOdometer: {
          "@type": "QuantitativeValue",
          value: car.mileageKm,
          unitCode: "KMT",
        },
        image: `https://myky-dev.github.io${basePath}${car.images[0]}`,
        offers: {
          "@type": "Offer",
          price: car.priceUsd,
          priceCurrency: "USD",
          availability:
            car.status === "sold"
              ? "https://schema.org/SoldOut"
              : car.status === "reserved"
              ? "https://schema.org/Reserved"
              : "https://schema.org/InStock",
          seller: {
            "@type": "AutoDealer",
            name: "Askar Auto",
          },
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <CarDetailView id={id} />
    </>
  );
}
