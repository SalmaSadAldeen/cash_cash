import { Suspense } from "react";

import { ProductDetailsContent } from "./ProductDetailsContent";

type ProductDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-bg" />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}