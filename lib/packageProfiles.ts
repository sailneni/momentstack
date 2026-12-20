export type PackageProfile = {
  length_cm: number;
  width_cm: number;
  height_cm: number;
  weight_g: number;
  package_type: "parcel";
};

type ShippableItem = {
  productSlug: string;
  formatId: string;
  sizeId: string;
  quantity: number;
};

function getItemPackage(item: ShippableItem): PackageProfile {
  const { productSlug, formatId, sizeId, quantity } = item;

  if (productSlug === "polaroid-cuts") {
    // Mini polaroid prints (54×86mm each), protective bubble mailer
    const isRingBound = formatId === "ring-bound";
    const heightCm = isRingBound
      ? 2 + Math.min(Math.ceil(quantity / 20) * 0.3, 2)
      : 1 + Math.min(Math.ceil(quantity / 30) * 0.3, 1.5);
    return {
      length_cm: 16,
      width_cm: 13,
      height_cm: Math.round(heightCm * 10) / 10,
      weight_g: (isRingBound ? 60 : 30) + quantity * 5,
      package_type: "parcel",
    };
  }

  if (productSlug === "mini-calendar") {
    const isRingBound = formatId === "ring-bound";

    if (sizeId === "a4") {
      // A4 sheets (210×297mm), 12 months of full-page prints
      return {
        length_cm: 32,
        width_cm: 23,
        height_cm: isRingBound ? 1.5 : 1,
        weight_g: isRingBound ? 350 : 250,
        package_type: "parcel",
      };
    }

    if (sizeId === "standard") {
      // Standard 4×6 in (102×152mm) monthly cards
      return {
        length_cm: 20,
        width_cm: 16,
        height_cm: isRingBound ? 4 : 3,
        weight_g: isRingBound ? 650 : 580,
        package_type: "parcel",
      };
    }

    // Mini 3×4 in (76×101mm) monthly cards
    return {
      length_cm: 15,
      width_cm: 12,
      height_cm: isRingBound ? 3 : 2.5,
      weight_g: isRingBound ? 420 : 360,
      package_type: "parcel",
    };
  }

  // Generic fallback
  return {
    length_cm: 20,
    width_cm: 16,
    height_cm: 3,
    weight_g: 300,
    package_type: "parcel",
  };
}

export function combinePackages(items: ShippableItem[]): PackageProfile {
  if (items.length === 0) {
    return { length_cm: 20, width_cm: 16, height_cm: 3, weight_g: 300, package_type: "parcel" };
  }

  const profiles = items.map(getItemPackage);
  const maxLength = Math.max(...profiles.map((p) => p.length_cm));
  const maxWidth  = Math.max(...profiles.map((p) => p.width_cm));
  const totalHeight = profiles.reduce((s, p) => s + p.height_cm, 0);
  const totalWeight = profiles.reduce((s, p) => s + p.weight_g, 0);
  return {
    length_cm: maxLength,
    width_cm: maxWidth,
    height_cm: Math.round(totalHeight * 10) / 10,
    weight_g: totalWeight,
    package_type: "parcel",
  };
}
