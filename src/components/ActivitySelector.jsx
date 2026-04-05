import { ACTIVITY_TYPES } from "@/lib/constants"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { formatPercent } from "@/lib/taxCalculations"

export function ActivitySelector({ value, onChange }) {
  const selected = ACTIVITY_TYPES[value]

  return (
    <div className="space-y-3">
      <Label htmlFor="activity-select" className="text-sm font-medium">
        Type d&apos;activité
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="activity-select" className="w-full">
          <SelectValue placeholder="Choisissez votre activité" />
        </SelectTrigger>
        <SelectContent>
          {Object.values(ACTIVITY_TYPES).map((activity) => (
            <SelectItem key={activity.id} value={activity.id}>
              {activity.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {selected && (
        <div className="rounded-lg border bg-muted/40 p-3 space-y-2">
          <p className="text-xs text-muted-foreground">{selected.description}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge variant="secondary" className="text-xs">
              Cotisations : {formatPercent(selected.cotisationsSociales)}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              Abattement IR : {formatPercent(selected.abattementIR)}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              Versement lib. : {formatPercent(selected.versementLiberatoire)}
            </Badge>
            <Badge variant="outline" className="text-xs">
              Plafond CA : {selected.plafondCA.toLocaleString("fr-FR")} €
            </Badge>
          </div>
        </div>
      )}
    </div>
  )
}
