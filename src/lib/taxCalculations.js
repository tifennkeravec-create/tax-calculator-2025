import { ACTIVITY_TYPES, IR_TRANCHES, TVA_THRESHOLDS, VERSEMENT_LIBERATOIRE_PLAFOND_RFR } from "./constants"

// ============================================================
// Calcul des cotisations sociales URSSAF
// ============================================================
export function calculateCotisationsSociales(ca, activityTypeId) {
  const activity = ACTIVITY_TYPES[activityTypeId]
  if (!activity || ca <= 0) return 0
  return ca * activity.cotisationsSociales
}

// ============================================================
// Calcul du versement libératoire de l'impôt
// ============================================================
export function calculateVersementLiberatoire(ca, activityTypeId) {
  const activity = ACTIVITY_TYPES[activityTypeId]
  if (!activity || ca <= 0) return 0
  return ca * activity.versementLiberatoire
}

// ============================================================
// Calcul de la base imposable (après abattement forfaitaire)
// ============================================================
export function calculateBaseImposable(ca, activityTypeId) {
  const activity = ACTIVITY_TYPES[activityTypeId]
  if (!activity || ca <= 0) return 0
  const abattementMinimum = 305 // abattement minimum garanti
  const abattement = Math.max(ca * activity.abattementIR, abattementMinimum)
  return Math.max(ca - abattement, 0)
}

// ============================================================
// Calcul de l'IR selon le barème progressif
// parts : nombre de parts fiscales du foyer
// autresRevenus : autres revenus imposables du foyer
// ============================================================
export function calculateIRProgressif(revenuImposable, parts = 1) {
  if (revenuImposable <= 0) return { impotTotal: 0, impotParTranche: [], tauxMoyen: 0, tauxMarginal: 0 }

  const revenuParPart = revenuImposable / parts
  let impotParPart = 0
  const impotParTranche = []
  let tauxMarginal = 0

  for (const tranche of IR_TRANCHES) {
    if (revenuParPart <= tranche.min) break
    const montantDansLaTranche = Math.min(revenuParPart, tranche.max) - tranche.min
    const impotTranche = montantDansLaTranche * tranche.taux
    impotParPart += impotTranche
    tauxMarginal = tranche.taux

    if (montantDansLaTranche > 0) {
      impotParTranche.push({
        min: tranche.min,
        max: tranche.max === Infinity ? null : tranche.max,
        taux: tranche.taux,
        montantImputable: montantDansLaTranche * parts,
        impot: impotTranche * parts,
      })
    }
  }

  const impotTotal = impotParPart * parts
  const tauxMoyen = revenuImposable > 0 ? impotTotal / revenuImposable : 0

  return { impotTotal, impotParTranche, tauxMoyen, tauxMarginal }
}

// ============================================================
// Statut TVA : franchise en base ou assujetti
// ============================================================
export function getTVAStatus(ca, activityTypeId) {
  const activity = ACTIVITY_TYPES[activityTypeId]
  if (!activity) return null

  const seuils = TVA_THRESHOLDS[activity.tvaCategory]
  const pourcentageAtteint = (ca / seuils.franchise) * 100

  if (ca < seuils.franchise) {
    return {
      statut: "franchise",
      label: "Franchise en base de TVA",
      description: "Vous ne facturez pas la TVA et ne pouvez pas la récupérer.",
      seuil: seuils.franchise,
      seuilMajore: seuils.seuilMajore,
      pourcentageAtteint,
      couleur: pourcentageAtteint >= 85 ? "warning" : "success",
    }
  }

  if (ca <= seuils.seuilMajore) {
    return {
      statut: "depassement_temporaire",
      label: "Dépassement temporaire",
      description: "Vous avez dépassé le seuil de franchise mais restez sous le seuil majoré. TVA applicable dès le 1er dépassement.",
      seuil: seuils.franchise,
      seuilMajore: seuils.seuilMajore,
      pourcentageAtteint,
      couleur: "warning",
    }
  }

  return {
    statut: "assujetti",
    label: "Assujetti à la TVA",
    description: "Vous facturez la TVA à vos clients et pouvez récupérer la TVA sur vos achats professionnels.",
    seuil: seuils.franchise,
    seuilMajore: seuils.seuilMajore,
    pourcentageAtteint,
    couleur: "error",
  }
}

// ============================================================
// Calcul de la TVA récupérable sur les achats (si assujetti)
// ============================================================
export function calculateTVARecuperable(purchases) {
  return purchases.reduce((total, purchase) => {
    const montantHT = purchase.montantTTC / (1 + purchase.tauxTVA)
    const tvaDeductible = montantHT * purchase.tauxTVA
    return total + tvaDeductible
  }, 0)
}

// ============================================================
// Calcul global - résumé complet des charges
// ============================================================
export function calculateFullSummary({ ca, activityTypeId, versementLiberatoireEnabled, parts, autresRevenusForFoyer, purchases, assujetti }) {
  const activity = ACTIVITY_TYPES[activityTypeId]
  if (!activity || ca <= 0) {
    return {
      cotisationsSociales: 0,
      versementLiberatoire: 0,
      baseImposable: 0,
      irEstime: null,
      totalCharges: 0,
      revenueNet: 0,
      tvaStatus: null,
      tvaRecuperable: 0,
    }
  }

  const cotisationsSociales = calculateCotisationsSociales(ca, activityTypeId)
  const versementLiberatoire = versementLiberatoireEnabled
    ? calculateVersementLiberatoire(ca, activityTypeId)
    : 0

  const baseImposable = calculateBaseImposable(ca, activityTypeId)
  const revenuImposableFoyer = baseImposable + (autresRevenusForFoyer || 0)
  const irEstime = versementLiberatoireEnabled
    ? null // IR prélevé via versement libératoire, pas besoin de l'estimer
    : calculateIRProgressif(revenuImposableFoyer, parts)

  const tvaStatus = getTVAStatus(ca, activityTypeId)
  const tvaRecuperable = assujetti ? calculateTVARecuperable(purchases) : 0

  const irMontant = versementLiberatoireEnabled
    ? versementLiberatoire
    : irEstime?.impotTotal * (baseImposable / Math.max(revenuImposableFoyer, 1)) || 0

  const totalCharges = cotisationsSociales + (versementLiberatoireEnabled ? versementLiberatoire : 0)
  const revenueNet = ca - cotisationsSociales - (versementLiberatoireEnabled ? versementLiberatoire : 0)

  return {
    cotisationsSociales,
    versementLiberatoire: versementLiberatoireEnabled ? versementLiberatoire : 0,
    baseImposable,
    irEstime,
    irMontant,
    totalCharges,
    revenueNet,
    tvaStatus,
    tvaRecuperable,
    activity,
  }
}

// ============================================================
// Vérifie l'éligibilité au versement libératoire
// ============================================================
export function isEligibleVersementLiberatoire(rfr, parts = 1) {
  const plafond = VERSEMENT_LIBERATOIRE_PLAFOND_RFR * parts
  return rfr <= plafond
}

// ============================================================
// Formatage monétaire
// ============================================================
export function formatCurrency(amount) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatPercent(rate) {
  return new Intl.NumberFormat("fr-FR", {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(rate)
}
