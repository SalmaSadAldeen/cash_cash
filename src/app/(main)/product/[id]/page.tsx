import { Suspense } from "react";

import { ProductDetailsContent } from "./ProductDetailsContent";

type ProductDetailsPageProps = {
  params: Promise<{ id: string }>;
};

async function ProductDetailsRoute({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;
  return <ProductDetailsContent id={id} />;
}

export default function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-bg" />}>
      <ProductDetailsRoute params={params} />
    </Suspense>
  );
}