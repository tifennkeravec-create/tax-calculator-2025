import { useState } from "react"
import { ActivitySelector } from "@/components/ActivitySelector"
import { RevenueInput } from "@/components/RevenueInput"
import { PurchaseManager } from "@/components/PurchaseManager"
import { TaxBreakdown } from "@/components/TaxBreakdown"
import { TVASection } from "@/components/TVASection"
import { IRSimulator } from "@/components/IRSimulator"
import { OptionsPanel } from "@/components/OptionsPanel"
import { SummaryCards } from "@/components/SummaryCards"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { calculateFullSummary, getTVAStatus } from "@/lib/taxCalculations"

const DEFAULT_STATE = {
  ca: 0,
  activityTypeId: "SERVICES_BNC",
  versementLiberatoireEnabled: false,
  rfr: 0,
  parts: 1,
  autresRevenus: 0,
  purchases: [],
}

export default function App() {
  const [state, setState] = useState(DEFAULT_STATE)

  const update = (key) => (value) => setState((prev) => ({ ...prev, [key]: value }))

  const tvaStatus = state.ca > 0 && state.activityTypeId
    ? getTVAStatus(state.ca, state.activityTypeId)
    : null
  const assujetti = tvaStatus?.statut === "assujetti" || tvaStatus?.statut === "depassement_temporaire"

  const summary = calculateFullSummary({
    ca: state.ca,
    activityTypeId: state.activityTypeId,
    versementLiberatoireEnabled: state.versementLiberatoireEnabled,
    parts: state.parts,
    autresRevenusForFoyer: state.autresRevenus,
    purchases: state.purchases,
    assujetti,
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 py-5">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Calculateur de taxes Auto-Entrepreneur
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                France — Données fiscales 2026 (cotisations URSSAF, barème IR, TVA)
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-full px-3 py-1.5">
              <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
              Mis à jour 2026
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">

        {/* Bloc d'entrée principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Colonne gauche : saisie */}
          <div className="lg:col-span-1 space-y-5">
            <div className="rounded-xl border bg-card p-5 space-y-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Votre activité
              </h2>
              <ActivitySelector
                value={state.activityTypeId}
                onChange={update("activityTypeId")}
              />
              <Separator />
              <RevenueInput
                ca={state.ca}
                activityTypeId={state.activityTypeId}
                onChange={update("ca")}
              />
              <Separator />
              <OptionsPanel
                versementLiberatoireEnabled={state.versementLiberatoireEnabled}
                onVersementLiberatoireChange={update("versementLiberatoireEnabled")}
                rfr={state.rfr}
                onRfrChange={update("rfr")}
                parts={state.parts}
                activityTypeId={state.activityTypeId}
              />
            </div>
          </div>

          {/* Colonne droite : résultats en direct */}
          <div className="lg:col-span-2 space-y-4">
            {/* Cartes résumé */}
            <SummaryCards
              ca={state.ca}
              activityTypeId={state.activityTypeId}
              versementLiberatoireEnabled={state.versementLiberatoireEnabled}
              parts={state.parts}
              autresRevenus={state.autresRevenus}
            />

            {/* Onglets : détail charges / TVA / IR */}
            <Tabs defaultValue="charges" className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="charges" className="flex-1">Charges sociales</TabsTrigger>
                <TabsTrigger value="tva" className="flex-1">TVA</TabsTrigger>
                <TabsTrigger value="ir" className="flex-1">Impôt sur le revenu</TabsTrigger>
              </TabsList>

              <TabsContent value="charges" className="mt-4">
                <TaxBreakdown ca={state.ca} summary={summary} />
              </TabsContent>

              <TabsContent value="tva" className="mt-4">
                <TVASection
                  ca={state.ca}
                  activityTypeId={state.activityTypeId}
                  purchases={state.purchases}
                  assujetti={assujetti}
                />
                {!state.ca && (
                  <p className="text-center text-sm text-muted-foreground py-8">
                    Saisissez votre chiffre d&apos;affaires pour voir votre situation TVA.
                  </p>
                )}
              </TabsContent>

              <TabsContent value="ir" className="mt-4">
                <IRSimulator
                  ca={state.ca}
                  activityTypeId={state.activityTypeId}
                  versementLiberatoireEnabled={state.versementLiberatoireEnabled}
                  parts={state.parts}
                  onPartsChange={update("parts")}
                  autresRevenus={state.autresRevenus}
                  onAutresRevenusChange={update("autresRevenus")}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Section achats professionnels */}
        <div className="rounded-xl border bg-card p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold">Achats & dépenses professionnelles</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {assujetti
                ? "Vous êtes assujetti à la TVA : la TVA sur vos achats est récupérable."
                : "En franchise de TVA, vous ne récupérez pas la TVA sur vos achats. Ces montants vous informent de vos charges réelles."}
            </p>
          </div>
          <PurchaseManager purchases={state.purchases} onChange={update("purchases")} />
        </div>

        {/* Footer informatif */}
        <footer className="rounded-xl border bg-muted/30 p-4 text-xs text-muted-foreground space-y-1">
          <p className="font-medium text-foreground/80">Avertissement</p>
          <p>
            Cet outil est fourni à titre indicatif uniquement. Les calculs sont basés sur les taux en vigueur en 2026
            (cotisations URSSAF, barème IR, seuils TVA). Consultez un expert-comptable pour une situation personnalisée.
          </p>
          <p>
            Sources :{" "}
            <a href="https://www.autoentrepreneur.urssaf.fr" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">autoentrepreneur.urssaf.fr</a>
            ,{" "}
            <a href="https://entreprendre.service-public.fr" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">service-public.fr</a>
            ,{" "}
            <a href="https://www.economie.gouv.fr" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">economie.gouv.fr</a>
          </p>
        </footer>
      </main>
    </div>
  )
}
