import OrderStatusClient from "./OrderStatusClient";

type Props = { params: Promise<{ id: string }> };

export default async function OrderStatusPage({ params }: Props) {
  const { id } = await params;
  return <OrderStatusClient id={id} />;
}
