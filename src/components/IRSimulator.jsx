import { calculateIRProgressif, formatCurrency, formatPercent } from "@/lib/taxCalculations"
import { ACTIVITY_TYPES, IR_TRANCHES } from "@/lib/constants"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

const PARTS_OPTIONS = [
  { value: "1", label: "1 part (célibataire)" },
  { value: "1.5", label: "1,5 part (1 enfant seul)" },
  { value: "2", label: "2 parts (couple)" },
  { value: "2.5", label: "2,5 parts (couple + 1 enfant)" },
  { value: "3", label: "3 parts (couple + 2 enfants)" },
  { value: "4", label: "4 parts (couple + 3 enfants)" },
]

export function IRSimulator({ ca, activityTypeId, versementLiberatoireEnabled, parts, onPartsChange, autresRevenus, onAutresRevenusChange }) {
  const activity = ACTIVITY_TYPES[activityTypeId]

  if (!activity || ca <= 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-sm text-muted-foreground">
            Saisissez votre chiffre d&apos;affaires pour simuler l&apos;impôt sur le revenu.
          </p>
        </CardContent>
      </Card>
    )
  }

  // Calcul de la base imposable de l'activité
  const abattementMin = 305
  const abattementMontant = Math.max(ca * activity.abattementIR, abattementMin)
  const baseImposableActivite = Math.max(ca - abattementMontant, 0)
  const revenuImposableFoyer = baseImposableActivite + (autresRevenus || 0)
  const { impotTotal, impotParTranche, tauxMoyen, tauxMarginal } = calculateIRProgressif(revenuImposableFoyer, parts)

  // Part de l'impôt attribuable à l'activité
  const ratioActivite = revenuImposableFoyer > 0 ? baseImposableActivite / revenuImposableFoyer : 1
  const irActivite = impotTotal * ratioActivite

  // Versement libératoire
  const versementLib = ca * activity.versementLiberatoire

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center justify-between flex-wrap gap-2">
          Simulation Impôt sur le Revenu
          {versementLiberatoireEnabled && (
            <Badge variant="secondary" className="text-xs">Versement libératoire activé</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Paramètres du foyer */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Parts fiscales du foyer</Label>
            <Select value={String(parts)} onValueChange={(v) => onPartsChange(parseFloat(v))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PARTS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Autres revenus du foyer (€)</Label>
            <Input
              type="number"
              min="0"
              step="100"
              placeholder="0"
              value={autresRevenus || ""}
              onChange={(e) => {
                const v = parseFloat(e.target.value)
                onAutresRevenusChange(isNaN(v) ? 0 : v)
              }}
            />
          </div>
        </div>

        <Separator />

        {versementLiberatoireEnabled ? (
          /* Mode versement libératoire */
          <div className="space-y-3">
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-3">
              <p className="text-xs font-medium text-blue-800 dark:text-blue-300">
                Versement libératoire de l&apos;impôt sur le revenu
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
                L&apos;impôt est prélevé directement sur votre CA au taux de {formatPercent(activity.versementLiberatoire)}.
                Vous n&apos;avez pas d&apos;impôt supplémentaire à payer en fin d&apos;année pour cette activité.
              </p>
            </div>
            <div className="flex justify-between items-center rounded-lg border p-3 bg-muted/20">
              <span className="text-sm">IR versé en cours d&apos;année</span>
              <span className="font-bold text-lg tabular-nums">{formatCurrency(versementLib)}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Conditions : RFR de l&apos;année N-2 ≤ 29 315 € × nombre de parts fiscales
            </p>
          </div>
        ) : (
          /* Mode barème progressif */
          <div className="space-y-3">
            <div className="rounded-lg bg-muted/40 p-3 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Base imposable activité</span>
                <span className="tabular-nums">{formatCurrency(baseImposableActivite)}</span>
              </div>
              {autresRevenus > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Autres revenus du foyer</span>
                  <span className="tabular-nums">+ {formatCurrency(autresRevenus)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-medium">
                <span>Revenu net imposable total</span>
                <span className="tabular-nums">{formatCurrency(revenuImposableFoyer)}</span>
              </div>
            </div>

            {/* Tranches d'imposition */}
            {impotParTranche.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Décomposition par tranche</p>
                {impotParTranche.map((t, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 rounded-full bg-primary/60 shrink-0" />
                    <span className="text-muted-foreground flex-1">
                      {t.max
                        ? `${t.min.toLocaleString("fr-FR")} – ${t.max.toLocaleString("fr-FR")} €`
                        : `> ${t.min.toLocaleString("fr-FR")} €`}
                      {" "}à {formatPercent(t.taux)}
                    </span>
                    <span className="tabular-nums font-medium">{formatCurrency(t.impot)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Résultat IR */}
            <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">IR total du foyer</span>
                <span className="tabular-nums font-semibold">{formatCurrency(impotTotal)}</span>
              </div>
              {autresRevenus > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Part attribuée à votre activité</span>
                  <span className="tabular-nums">{formatCurrency(irActivite)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Taux moyen d&apos;imposition</span>
                <span>{formatPercent(tauxMoyen)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Taux marginal (dernière tranche)</span>
                <span>{formatPercent(tauxMarginal)}</span>
              </div>
            </div>

            {/* Tranches du barème pour référence */}
            <details className="text-xs text-muted-foreground">
              <summary className="cursor-pointer hover:text-foreground transition-colors">
                Voir le barème progressif 2026 complet
              </summary>
              <div className="mt-2 rounded-lg border divide-y text-xs">
                {IR_TRANCHES.map((t, i) => (
                  <div key={i} className="flex justify-between px-3 py-1.5">
                    <span>
                      {t.max === Infinity
                        ? `> ${t.min.toLocaleString("fr-FR")} €`
                        : `${t.min.toLocaleString("fr-FR")} – ${t.max.toLocaleString("fr-FR")} €`}
                    </span>
                    <span className="font-medium">{formatPercent(t.taux)}</span>
                  </div>
                ))}
              </div>
              <p className="mt-1 text-xs">Par part fiscale. Source : barème IR 2026 (revenus 2025).</p>
            </details>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
