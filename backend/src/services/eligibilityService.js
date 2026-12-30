const RESTRICTED_SCHEDULES = new Set(['H', 'H1', 'X']);

/**
 * Configurable purchase eligibility check for pharmaceutical products.
 * Prescription medicines are never automatically purchasable.
 */
export function checkPurchaseEligibility(product, config = {}) {
  const {
    pharmacistApproved = false,
    requireActiveStatus = true,
    checkExpiry = true,
  } = config;

  const reasons = [];

  if (!product) {
    return { eligible: false, reasons: ['Product not found'] };
  }

  if (requireActiveStatus && (product.status !== 'active' || !product.isActive)) {
    reasons.push('Product is not currently active in catalogue');
  }

  if (!product.saleEnabled) {
    reasons.push('Online sale is not enabled for this product');
  }

  if (product.sellingPrice === null || product.sellingPrice === undefined || Number(product.sellingPrice) <= 0) {
    reasons.push('Selling price has not been verified by an administrator');
  }

  const schedule = String(product.drugSchedule || 'OTC').toUpperCase();
  const isPrescriptionControlled =
    Boolean(product.prescriptionRequired) ||
    Boolean(product.requiresPharmacistReview) ||
    RESTRICTED_SCHEDULES.has(schedule);

  if (isPrescriptionControlled && !pharmacistApproved) {
    reasons.push('Requires valid prescription & pharmacist verification before purchase');
  }

  if (Number(product.quantityAvailable ?? 0) <= 0) {
    reasons.push('Currently out of stock');
  }

  if (checkExpiry && product.expiryDate) {
    const exp = new Date(product.expiryDate);
    if (!Number.isNaN(exp.getTime()) && exp <= new Date()) {
      reasons.push('Current batch has expired');
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    requiresPrescription: isPrescriptionControlled,
  };
}
