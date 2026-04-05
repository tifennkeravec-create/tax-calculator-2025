import { ACTIVITY_TYPES } from "@/lib/constants"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"

export function RevenueInput({ ca, activityTypeId, onChange }) {
  const activity = ACTIVITY_TYPES[activityTypeId]
  const plafond = activity?.plafondCA ?? 0
  const pourcentage = plafond > 0 ? Math.min((ca / plafond) * 100, 100) : 0

  const getProgressColor = () => {
    if (pourcentage >= 100) return "bg-red-500"
    if (pourcentage >= 85) return "bg-orange-500"
    return "bg-green-500"
  }

  const handleChange = (e) => {
    const raw = e.target.value.replace(/\s/g, "").replace(",", ".")
    const parsed = parseFloat(raw)
    onChange(isNaN(parsed) || parsed < 0 ? 0 : parsed)
  }

  return (
    <div className="space-y-3">
      <Label htmlFor="ca-input" className="text-sm font-medium">
        Chiffre d&apos;affaires annuel (€)
      </Label>
      <div className="relative">
        <Input
          id="ca-input"
          type="number"
          min="0"
          step="100"
          value={ca || ""}
          onChange={handleChange}
          placeholder="Ex : 45 000"
          className="pr-8 text-lg"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">€</span>
      </div>

      {activity && ca > 0 && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Plafond CA ({activity.label})</span>
            <span className={ca > plafond ? "text-red-500 font-medium" : ""}>
              {ca.toLocaleString("fr-FR")} € / {plafond.toLocaleString("fr-FR")} €
            </span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className={`h-full transition-all ${getProgressColor()}`}
              style={{ width: `${pourcentage}%` }}
            />
          </div>
          {ca > plafond && (
            <Badge variant="destructive" className="text-xs w-full justify-center">
              ⚠️ Plafond de CA dépassé — vous ne pouvez plus bénéficier du régime micro-entreprise
            </Badge>
          )}
          {ca <= plafond && pourcentage >= 85 && (
            <Badge variant="outline" className="text-xs w-full justify-center border-orange-400 text-orange-600">
              Attention : vous approchez du plafond ({pourcentage.toFixed(0)}%)
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}
