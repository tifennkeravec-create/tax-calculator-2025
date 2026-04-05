import { useState } from "react"
import { PURCHASE_CATEGORIES, TVA_RATES } from "@/lib/constants"
import { formatCurrency } from "@/lib/taxCalculations"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

const EMPTY_PURCHASE = {
  id: null,
  description: "",
  montantTTC: "",
  tauxTVA: 0.20,
  categoryId: "autre",
}

export function PurchaseManager({ purchases, onChange }) {
  const [form, setForm] = useState(EMPTY_PURCHASE)

  const handleAdd = () => {
    const montant = parseFloat(String(form.montantTTC).replace(",", "."))
    if (!form.description.trim() || isNaN(montant) || montant <= 0) return

    const category = PURCHASE_CATEGORIES.find((c) => c.id === form.categoryId)
    const newPurchase = {
      id: crypto.randomUUID(),
      description: form.description.trim(),
      montantTTC: montant,
      tauxTVA: form.tauxTVA,
      categoryId: form.categoryId,
      categoryLabel: category?.label ?? "Autre",
    }

    onChange([...purchases, newPurchase])
    setForm(EMPTY_PURCHASE)
  }

  const handleRemove = (id) => {
    onChange(purchases.filter((p) => p.id !== id))
  }

  const handleCategoryChange = (categoryId) => {
    const category = PURCHASE_CATEGORIES.find((c) => c.id === categoryId)
    setForm((prev) => ({ ...prev, categoryId, tauxTVA: category?.tauxTVA ?? 0.20 }))
  }

  const totalTTC = purchases.reduce((sum, p) => sum + p.montantTTC, 0)
  const totalTVA = purchases.reduce((sum, p) => {
    const ht = p.montantTTC / (1 + p.tauxTVA)
    return sum + ht * p.tauxTVA
  }, 0)

  return (
    <div className="space-y-4">
      {/* Formulaire d'ajout */}
      <div className="rounded-lg border bg-muted/20 p-4 space-y-3">
        <p className="text-sm font-medium text-muted-foreground">Ajouter un achat professionnel</p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Input
              placeholder="Ex : MacBook Pro, abonnement Adobe..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Montant TTC (€)</Label>
            <Input
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={form.montantTTC}
              onChange={(e) => setForm((p) => ({ ...p, montantTTC: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Catégorie</Label>
            <Select value={form.categoryId} onValueChange={handleCategoryChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PURCHASE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Taux TVA</Label>
            <Select
              value={String(form.tauxTVA)}
              onValueChange={(v) => setForm((p) => ({ ...p, tauxTVA: parseFloat(v) }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TVA_RATES.map((r) => (
                  <SelectItem key={r.id} value={String(r.taux)}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={handleAdd} size="sm" className="w-full">
          + Ajouter cet achat
        </Button>
      </div>

      {/* Liste des achats */}
      {purchases.length > 0 && (
        <div className="space-y-2">
          {purchases.map((purchase) => {
            const ht = purchase.montantTTC / (1 + purchase.tauxTVA)
            const tva = purchase.montantTTC - ht
            return (
              <div
                key={purchase.id}
                className="flex items-center justify-between rounded-lg border p-3 bg-background group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium truncate">{purchase.description}</span>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {purchase.categoryLabel}
                    </Badge>
                  </div>
                  <div className="flex gap-3 mt-0.5 text-xs text-muted-foreground">
                    <span>TTC : {formatCurrency(purchase.montantTTC)}</span>
                    <span>HT : {formatCurrency(ht)}</span>
                    <span>TVA ({(purchase.tauxTVA * 100).toFixed(1)}%) : {formatCurrency(tva)}</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemove(purchase.id)}
                  className="ml-2 text-muted-foreground hover:text-destructive shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ✕
                </Button>
              </div>
            )
          })}

          <Separator />
          <div className="flex justify-between text-sm font-medium px-1">
            <span>Total achats TTC</span>
            <span>{formatCurrency(totalTTC)}</span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground px-1">
            <span>Dont TVA totale</span>
            <span>{formatCurrency(totalTVA)}</span>
          </div>
        </div>
      )}

      {purchases.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-4">
          Aucun achat ajouté. Renseignez vos dépenses professionnelles ci-dessus.
        </p>
      )}
    </div>
  )
}
