export const instant = false;

import { getOrderById } from "@/lib/db";
import { notFound } from "next/navigation";
import OrderDetailClient from "./OrderDetailClient";

type Params = Promise<{ id: string }>;

export default async function OrderDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  let order = null;
  try {
    order = await getOrderById(id);
  } catch (err) {
    console.error("Failed to fetch order:", err);
  }
  if (!order) notFound();
  return <OrderDetailClient order={order} />;
}
