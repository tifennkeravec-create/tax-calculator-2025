import { formatCurrency, getTVAStatus, calculateTVARecuperable } from "@/lib/taxCalculations"
import { ACTIVITY_TYPES } from "@/lib/constants"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"

const STATUS_CONFIG = {
  franchise: {
    badge: "default",
    icon: "✅",
    bgClass: "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800",
  },
  depassement_temporaire: {
    badge: "warning",
    icon: "⚠️",
    bgClass: "bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-800",
  },
  assujetti: {
    badge: "destructive",
    icon: "❗",
    bgClass: "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800",
  },
}

export function TVASection({ ca, activityTypeId, purchases, assujetti }) {
  if (!activityTypeId || ca <= 0) return null

  const activity = ACTIVITY_TYPES[activityTypeId]
  const tvaStatus = getTVAStatus(ca, activityTypeId)
  if (!tvaStatus) return null

  const config = STATUS_CONFIG[tvaStatus.statut] ?? STATUS_CONFIG.franchise
  const pourcentageAtteint = Math.min(tvaStatus.pourcentageAtteint, 100)
  const tvaRecuperable = assujetti ? calculateTVARecuperable(purchases) : 0

  const totalTVAFrance = ca * 0.20 // TVA collectée si assujetti
  const resteAVerser = totalTVAFrance - tvaRecuperable

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Situation TVA</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Statut TVA */}
        <div className={`rounded-lg border p-3 ${config.bgClass}`}>
          <div className="flex items-start gap-2">
            <span className="text-lg">{config.icon}</span>
            <div>
              <p className="text-sm font-semibold">{tvaStatus.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{tvaStatus.description}</p>
            </div>
          </div>
        </div>

        {/* Progression vers le seuil */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progression vers le seuil de franchise</span>
            <span className="font-medium">{pourcentageAtteint.toFixed(0)}%</span>
          </div>
          <Progress value={pourcentageAtteint} className="h-2" />
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">0 €</span>
            <span className="font-medium">
              Seuil : {tvaStatus.seuil.toLocaleString("fr-FR")} €
              <span className="text-muted-foreground"> (majoré : {tvaStatus.seuilMajore.toLocaleString("fr-FR")} €)</span>
            </span>
          </div>
        </div>

        {/* Info franchise */}
        {(tvaStatus.statut === "franchise") && (
          <div className="rounded-lg bg-muted/40 p-3 space-y-1">
            <p className="text-xs font-medium">En franchise en base de TVA :</p>
            <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
              <li>Vous facturez sans TVA (mention obligatoire : <em>&quot;TVA non applicable, art. 293 B du CGI&quot;</em>)</li>
              <li>Vous ne récupérez pas la TVA sur vos achats</li>
              <li>Vos prix sont plus compétitifs pour les clients particuliers</li>
            </ul>
          </div>
        )}

        {/* Info dépassement */}
        {tvaStatus.statut === "depassement_temporaire" && (
          <div className="rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 p-3 space-y-1">
            <p className="text-xs font-medium text-orange-800 dark:text-orange-300">Dépassement du seuil simple :</p>
            <ul className="text-xs text-orange-700 dark:text-orange-400 space-y-1 list-disc list-inside">
              <li>Vous devez commencer à facturer la TVA dès le 1er dépassement</li>
              <li>Vous pouvez récupérer la TVA sur vos achats</li>
              <li>Le retour à la franchise est possible si votre CA repasse sous le seuil l&apos;année suivante</li>
            </ul>
          </div>
        )}

        {/* Simulation TVA si assujetti */}
        {(tvaStatus.statut === "assujetti" || assujetti) && (
          <>
            <Separator />
            <div className="space-y-2">
              <p className="text-xs font-medium">Simulation TVA (si assujetti — taux 20%)</p>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">TVA collectée (CA × 20%)</span>
                  <span className="font-semibold tabular-nums">{formatCurrency(totalTVAFrance)}</span>
                </div>
                {purchases.length > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">TVA déductible (achats)</span>
                    <span className="font-semibold text-green-600 tabular-nums">
                      − {formatCurrency(tvaRecuperable)}
                    </span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold">
                  <span>TVA nette à reverser à l&apos;État</span>
                  <span className="tabular-nums text-red-600 dark:text-red-400">
                    {formatCurrency(Math.max(resteAVerser, 0))}
                  </span>
                </div>
                {tvaRecuperable > 0 && (
                  <p className="text-xs text-green-600 dark:text-green-400">
                    Économie grâce aux achats professionnels : {formatCurrency(tvaRecuperable)}
                  </p>
                )}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
