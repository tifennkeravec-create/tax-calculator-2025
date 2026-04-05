import { ACTIVITY_TYPES, VERSEMENT_LIBERATOIRE_PLAFOND_RFR } from "@/lib/constants"
import { formatCurrency } from "@/lib/taxCalculations"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

export function OptionsPanel({
  versementLiberatoireEnabled,
  onVersementLiberatoireChange,
  rfr,
  onRfrChange,
  parts,
  activityTypeId,
}) {
  const activity = ACTIVITY_TYPES[activityTypeId]
  const plafondRFR = VERSEMENT_LIBERATOIRE_PLAFOND_RFR * parts
  const eligible = rfr > 0 ? rfr <= plafondRFR : null

  return (
    <div className="space-y-4">
      {/* Versement libératoire */}
      <div className="rounded-lg border p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <Label className="text-sm font-medium cursor-pointer" htmlFor="vl-toggle">
              Versement libératoire de l&apos;IR
            </Label>
            <p className="text-xs text-muted-foreground">
              Payez l&apos;impôt en même temps que vos cotisations sociales (taux fixe sur le CA)
            </p>
          </div>
          <button
            id="vl-toggle"
            role="switch"
            aria-checked={versementLiberatoireEnabled}
            onClick={() => onVersementLiberatoireChange(!versementLiberatoireEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 shrink-0 ${
              versementLiberatoireEnabled ? "bg-primary" : "bg-input"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                versementLiberatoireEnabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {activity && versementLiberatoireEnabled && (
          <div className="bg-muted/40 rounded-lg p-2.5 space-y-2">
            <p className="text-xs font-medium">
              Taux applicable : <span className="text-primary">{(activity.versementLiberatoire * 100).toFixed(1)}% du CA</span>
            </p>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Votre revenu fiscal de référence 2024 (RFR N-2, par part : plafond {formatCurrency(plafondRFR)})
              </Label>
              <Input
                type="number"
                min="0"
                step="100"
                placeholder="Entrez votre RFR..."
                value={rfr || ""}
                onChange={(e) => {
                  const v = parseFloat(e.target.value)
                  onRfrChange(isNaN(v) ? 0 : v)
                }}
                className="text-sm"
              />
              {rfr > 0 && (
                <Badge
                  variant={eligible ? "default" : "destructive"}
                  className="text-xs"
                >
                  {eligible
                    ? "✅ Éligible au versement libératoire"
                    : `❌ Non éligible (RFR dépasse ${formatCurrency(plafondRFR)} pour ${parts} part${parts > 1 ? "s" : ""})`}
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
