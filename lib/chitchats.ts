const CHITCHATS_BASE = "https://chitchats.com/api/v1";

export type ShipmentRate = {
  postage_type: string;
  postage_description: string;
  delivery_time_description?: string;
  purchase_amount: string;
  payment_amount: string;
};

export type CreatedShipment = {
  id: string;
  status: string;
  rates?: ShipmentRate[];
  purchase_amount?: string;
  payment_amount?: string;
  tracking_number?: string;
  label_png_url?: string;
  label_pdf_url?: string;
  postage_type?: string;
};

type CreateShipmentBody = {
  name: string;
  address_1: string;
  address_2?: string;
  city: string;
  province_code?: string;
  postal_code?: string;
  country_code: string;
  description: string;
  value: string;
  value_currency: "cad" | "usd";
  package_type: "parcel" | "envelope" | "postcard" | "unknown";
  weight_unit: "g" | "kg" | "oz" | "lb";
  weight: number;
  size_unit: "cm" | "m" | "in";
  size_x: number;
  size_y: number;
  size_z: number;
  postage_type: string;
  ship_date?: string;
};

function getCredentials(): { clientId: string; apiToken: string } {
  const clientId = process.env.CHITCHATS_CLIENT_ID;
  const apiToken = process.env.CHITCHATS_API_TOKEN;
  if (!clientId || !apiToken) {
    throw new Error("Shipping service not configured.");
  }
  return { clientId, apiToken };
}

export async function getRates(params: {
  toName: string;
  toAddress1: string;
  toCity: string;
  toProvinceCode: string;
  toPostalCode: string;
  description: string;
  orderValueCad: number;
  weightG: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  packageType: "parcel";
}): Promise<{ rates: ShipmentRate[]; shipmentId: string }> {
  const { clientId, apiToken } = getCredentials();

  const body: CreateShipmentBody = {
    name: params.toName || "Customer",
    address_1: params.toAddress1 || "1 Main St",
    city: params.toCity,
    province_code: params.toProvinceCode,
    postal_code: params.toPostalCode.replace(/\s/g, ""),
    country_code: "CA",
    description: params.description,
    value: params.orderValueCad.toFixed(2),
    value_currency: "cad",
    package_type: params.packageType,
    weight_unit: "g",
    weight: Math.max(1, Math.round(params.weightG)),
    size_unit: "cm",
    size_x: params.lengthCm,
    size_y: params.widthCm,
    size_z: params.heightCm,
    postage_type: "unknown",
    ship_date: "today",
  };

  const res = await fetch(`${CHITCHATS_BASE}/clients/${clientId}/shipments`, {
    method: "POST",
    headers: {
      Authorization: apiToken,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(body),
  });

  const responseText = await res.text();
  if (!res.ok) {
    throw new Error(`Shipping API error (${res.status}): ${responseText.slice(0, 300)}`);
  }

  let data: { shipment: CreatedShipment };
  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error(`Shipping API returned invalid JSON: ${responseText.slice(0, 200)}`);
  }

  const rates = data.shipment?.rates ?? [];
  console.log(`[chitchats] shipment ${data.shipment?.id} → ${rates.length} rate(s):`, rates.map((r) => `${r.postage_type} $${r.payment_amount}`));

  return {
    shipmentId: data.shipment?.id ?? "",
    rates,
  };
}

export async function deleteShipment(shipmentId: string): Promise<void> {
  const { clientId, apiToken } = getCredentials();
  await fetch(`${CHITCHATS_BASE}/clients/${clientId}/shipments/${shipmentId}`, {
    method: "DELETE",
    headers: { Authorization: apiToken },
  });
}

export async function createShipmentForPurchase(params: {
  toName: string;
  toAddress1: string;
  toAddress2?: string;
  toCity: string;
  toProvinceCode: string;
  toPostalCode: string;
  description: string;
  orderValueCad: number;
  weightG: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  packageType: "parcel";
  postageType: string;
}): Promise<CreatedShipment> {
  const { clientId, apiToken } = getCredentials();

  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const body: CreateShipmentBody = {
    name: params.toName,
    address_1: params.toAddress1,
    address_2: params.toAddress2,
    city: params.toCity,
    province_code: params.toProvinceCode,
    postal_code: params.toPostalCode.replace(/\s/g, ""),
    country_code: "CA",
    description: params.description,
    value: params.orderValueCad.toFixed(2),
    value_currency: "cad",
    package_type: params.packageType,
    weight_unit: "g",
    weight: Math.max(1, Math.round(params.weightG)),
    size_unit: "cm",
    size_x: params.lengthCm,
    size_y: params.widthCm,
    size_z: params.heightCm,
    postage_type: params.postageType,
    ship_date: today,
  };

  const res = await fetch(`${CHITCHATS_BASE}/clients/${clientId}/shipments`, {
    method: "POST",
    headers: {
      Authorization: apiToken,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Shipping API error (${res.status}): ${text.slice(0, 300)}`);
  }

  const data = (await res.json()) as { shipment: CreatedShipment };
  return data.shipment;
}

export async function getShipment(shipmentId: string): Promise<CreatedShipment> {
  const { clientId, apiToken } = getCredentials();
  const res = await fetch(`${CHITCHATS_BASE}/clients/${clientId}/shipments/${shipmentId}`, {
    headers: { Authorization: apiToken },
  });
  if (!res.ok) throw new Error(`Failed to fetch shipment ${shipmentId}`);
  const data = (await res.json()) as { shipment: CreatedShipment };
  return data.shipment;
}
