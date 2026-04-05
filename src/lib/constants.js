// ============================================================
// Constantes fiscales auto-entrepreneur France - 2026
// Sources : URSSAF, Service-Public, Economie.gouv.fr
// ============================================================

export const ACTIVITY_TYPES = {
  VENTE: {
    id: "VENTE",
    label: "Vente de marchandises / Achat-revente",
    description: "Commerce de détail, fournitures, denrées à emporter ou consommer sur place",
    cotisationsSociales: 0.123,
    versementLiberatoire: 0.01,
    abattementIR: 0.71,
    plafondCA: 203100,
    tvaCategory: "vente",
  },
  SERVICES_BIC: {
    id: "SERVICES_BIC",
    label: "Prestations de services BIC",
    description: "Artisans, services commerciaux et industriels",
    cotisationsSociales: 0.212,
    versementLiberatoire: 0.017,
    abattementIR: 0.50,
    plafondCA: 83600,
    tvaCategory: "services",
  },
  SERVICES_BNC: {
    id: "SERVICES_BNC",
    label: "Professions libérales non réglementées (BNC)",
    description: "Consultants, freelances, coaches, graphistes, développeurs...",
    cotisationsSociales: 0.256,
    versementLiberatoire: 0.022,
    abattementIR: 0.34,
    plafondCA: 83600,
    tvaCategory: "services",
  },
  CIPAV: {
    id: "CIPAV",
    label: "Professions libérales réglementées (CIPAV)",
    description: "Architectes, ingénieurs, géomètres, experts-comptables...",
    cotisationsSociales: 0.232,
    versementLiberatoire: 0.022,
    abattementIR: 0.34,
    plafondCA: 83600,
    tvaCategory: "services",
  },
}

// Seuils de franchise en base de TVA (inchangés en 2026 - Loi n°2025-1044)
export const TVA_THRESHOLDS = {
  vente: {
    franchise: 85000,
    seuilMajore: 93500,
  },
  services: {
    franchise: 37500,
    seuilMajore: 41250,
  },
}

export const TVA_RATES = [
  { id: "standard", label: "Taux normal 20%", taux: 0.20 },
  { id: "intermediaire", label: "Taux intermédiaire 10%", taux: 0.10 },
  { id: "reduit", label: "Taux réduit 5.5%", taux: 0.055 },
  { id: "super_reduit", label: "Taux super-réduit 2.1%", taux: 0.021 },
]

// Barème progressif IR 2026 (déclaration des revenus 2025)
export const IR_TRANCHES = [
  { min: 0, max: 11294, taux: 0 },
  { min: 11294, max: 28797, taux: 0.11 },
  { min: 28797, max: 82341, taux: 0.30 },
  { min: 82341, max: 177106, taux: 0.41 },
  { min: 177106, max: Infinity, taux: 0.45 },
]

// Plafond RFR pour versement libératoire (N-2 de l'année de l'option)
// Pour 2026 : RFR 2024 (avis d'imposition 2025) par part fiscale
export const VERSEMENT_LIBERATOIRE_PLAFOND_RFR = 29315 // par part fiscale

export const PURCHASE_CATEGORIES = [
  { id: "materiel", label: "Matériel & équipements", tauxTVA: 0.20 },
  { id: "logiciel", label: "Logiciels & abonnements", tauxTVA: 0.20 },
  { id: "formation", label: "Formation professionnelle", tauxTVA: 0.20 },
  { id: "transport", label: "Transport & déplacements", tauxTVA: 0.20 },
  { id: "restauration", label: "Restauration professionnelle", tauxTVA: 0.10 },
  { id: "telephone", label: "Téléphone & internet", tauxTVA: 0.20 },
  { id: "bureau", label: "Fournitures de bureau", tauxTVA: 0.20 },
  { id: "communication", label: "Communication & publicité", tauxTVA: 0.20 },
  { id: "autre", label: "Autre dépense professionnelle", tauxTVA: 0.20 },
]
