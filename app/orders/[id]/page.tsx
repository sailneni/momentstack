import { Suspense } from "react";
import OrderStatusClient from "./OrderStatusClient";

type Props = { params: Promise<{ id: string }> };

export default function OrderStatusPage({ params }: Props) {
  return (
    <Suspense>
      <OrderStatus params={params} />
    </Suspense>
  );
}

async function OrderStatus({ params }: Props) {
  const { id } = await params;
  return <OrderStatusClient id={id} />;
}
