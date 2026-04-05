import { formatCurrency, formatPercent } from "@/lib/taxCalculations"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

function TaxRow({ label, amount, percent, highlight, color = "default" }) {
  const colorClass = {
    default: "bg-muted",
    red: "bg-red-100 dark:bg-red-950",
    orange: "bg-orange-100 dark:bg-orange-950",
    green: "bg-green-100 dark:bg-green-950",
    blue: "bg-blue-100 dark:bg-blue-950",
  }[color]

  return (
    <div className={`flex items-center justify-between rounded-lg px-3 py-2.5 ${highlight ? colorClass : ""}`}>
      <div className="flex items-center gap-2">
        <span className="text-sm">{label}</span>
        {percent !== undefined && (
          <span className="text-xs text-muted-foreground">({formatPercent(percent)})</span>
        )}
      </div>
      <span className={`text-sm font-semibold tabular-nums ${highlight ? "" : "text-muted-foreground"}`}>
        {formatCurrency(amount)}
      </span>
    </div>
  )
}

export function TaxBreakdown({ ca, summary }) {
  if (!summary || ca <= 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-sm text-muted-foreground">
            Saisissez votre chiffre d&apos;affaires pour voir le détail des charges.
          </p>
        </CardContent>
      </Card>
    )
  }

  const { cotisationsSociales, versementLiberatoire, baseImposable, totalCharges, revenueNet, activity } = summary
  const chargesPercent = ca > 0 ? totalCharges / ca : 0
  const netPercent = ca > 0 ? revenueNet / ca : 0

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center justify-between">
          Détail des charges
          <Badge variant="outline">{activity?.label}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        <TaxRow label="Chiffre d'affaires brut" amount={ca} highlight color="blue" />

        <Separator className="my-2" />
        <p className="text-xs font-medium text-muted-foreground px-3 pb-1">Cotisations sociales (URSSAF)</p>
        <TaxRow
          label="Cotisations URSSAF"
          amount={cotisationsSociales}
          percent={activity?.cotisationsSociales}
          highlight
          color="red"
        />

        {versementLiberatoire > 0 && (
          <>
            <Separator className="my-2" />
            <p className="text-xs font-medium text-muted-foreground px-3 pb-1">Impôt sur le revenu (versement libératoire)</p>
            <TaxRow
              label="Versement libératoire IR"
              amount={versementLiberatoire}
              percent={activity?.versementLiberatoire}
              highlight
              color="orange"
            />
          </>
        )}

        <Separator className="my-2" />
        <p className="text-xs font-medium text-muted-foreground px-3 pb-1">Base imposable (barème IR)</p>
        <div className="flex items-center justify-between rounded-lg px-3 py-2 bg-muted/50">
          <div className="space-y-0.5">
            <span className="text-xs">Abattement forfaitaire {formatPercent(activity?.abattementIR)}</span>
            <p className="text-xs text-muted-foreground">
              − {formatCurrency(ca * (activity?.abattementIR ?? 0))}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Base imposable</p>
            <p className="text-sm font-semibold tabular-nums">{formatCurrency(baseImposable)}</p>
          </div>
        </div>

        <Separator className="my-2" />

        {/* Récapitulatif visuel */}
        <div className="rounded-lg border p-3 space-y-2 bg-muted/20">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Total charges sociales</span>
            <span className="font-semibold text-red-600 dark:text-red-400 tabular-nums">
              − {formatCurrency(totalCharges)}
            </span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Taux de charge effectif</span>
            <span>{formatPercent(chargesPercent)}</span>
          </div>
          <Separator />
          <div className="flex justify-between text-sm font-bold">
            <span>Revenu net (avant IR)</span>
            <span className="text-green-600 dark:text-green-400 tabular-nums">
              {formatCurrency(revenueNet)}
            </span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Part du CA conservée</span>
            <span>{formatPercent(netPercent)}</span>
          </div>
        </div>

        {/* Barre visuelle */}
        <div className="pt-2 space-y-1">
          <p className="text-xs text-muted-foreground px-1">Répartition du CA</p>
          <div className="flex h-4 w-full overflow-hidden rounded-full">
            <div
              className="bg-green-500 transition-all"
              style={{ width: `${netPercent * 100}%` }}
              title={`Net : ${formatCurrency(revenueNet)}`}
            />
            <div
              className="bg-red-400 transition-all"
              style={{ width: `${chargesPercent * 100}%` }}
              title={`Charges : ${formatCurrency(totalCharges)}`}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-green-500" /> Net
            </span>
            <span className="flex items-center gap-1">
              Charges <span className="inline-block w-2 h-2 rounded-full bg-red-400" />
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
