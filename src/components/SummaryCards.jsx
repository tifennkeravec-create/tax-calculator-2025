import { formatCurrency, formatPercent, calculateIRProgressif, calculateBaseImposable } from "@/lib/taxCalculations"
import { ACTIVITY_TYPES } from "@/lib/constants"
import { Card, CardContent } from "@/components/ui/card"

function MetricCard({ label, value, subtitle, color = "default" }) {
  const colorClass = {
    default: "text-foreground",
    green: "text-green-600 dark:text-green-400",
    red: "text-red-600 dark:text-red-400",
    orange: "text-orange-600 dark:text-orange-400",
    blue: "text-blue-600 dark:text-blue-400",
  }[color]

  return (
    <Card>
      <CardContent className="pt-4 pb-3">
        <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
        <p className={`text-2xl font-bold tabular-nums ${colorClass}`}>{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </CardContent>
    </Card>
  )
}

export function SummaryCards({ ca, activityTypeId, versementLiberatoireEnabled, parts, autresRevenus }) {
  const activity = ACTIVITY_TYPES[activityTypeId]

  if (!activity || ca <= 0) return null

  const cotisations = ca * activity.cotisationsSociales
  const versementLib = versementLiberatoireEnabled ? ca * activity.versementLiberatoire : 0
  const revenueNet = ca - cotisations - versementLib

  const baseImposable = calculateBaseImposable(ca, activityTypeId)
  const revenuImposableFoyer = baseImposable + (autresRevenus || 0)
  const { impotTotal } = calculateIRProgressif(revenuImposableFoyer, parts)
  const ratioActivite = revenuImposableFoyer > 0 ? baseImposable / revenuImposableFoyer : 1
  const irEstime = versementLiberatoireEnabled ? versementLib : impotTotal * ratioActivite

  const revenuReel = revenueNet - (versementLiberatoireEnabled ? 0 : irEstime)
  const tauxChargesTotal = ca > 0 ? (cotisations + irEstime) / ca : 0

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <MetricCard
        label="Revenu net (avant IR)"
        value={formatCurrency(revenueNet)}
        subtitle={`${formatPercent(revenueNet / ca)} du CA`}
        color="green"
      />
      <MetricCard
        label="Cotisations URSSAF"
        value={formatCurrency(cotisations)}
        subtitle={`Taux : ${formatPercent(activity.cotisationsSociales)}`}
        color="red"
      />
      <MetricCard
        label={versementLiberatoireEnabled ? "IR (versement lib.)" : "IR estimé"}
        value={formatCurrency(irEstime)}
        subtitle={versementLiberatoireEnabled ? `${formatPercent(activity.versementLiberatoire)} du CA` : `Taux moyen : ${formatPercent(irEstime / ca)}`}
        color="orange"
      />
      <MetricCard
        label="Revenu réel estimé"
        value={formatCurrency(revenuReel)}
        subtitle={`Taux global de charges : ${formatPercent(tauxChargesTotal)}`}
        color="blue"
      />
    </div>
  )
}
