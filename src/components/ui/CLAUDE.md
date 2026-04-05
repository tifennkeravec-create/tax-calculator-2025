Attention : tous les components dans `src/components/ui` doivent être téléchargés via Shadcn/UI.

## Commands

```bash
npm run dev      # Démarre le serveur de dev sur le port 5173 (host: true — accessible sur toutes les interfaces)
npm run build    # Build de production → dist/
npm run preview  # Sert le build de production localement
npm run lint     # ESLint
```

**WSL2 :** Le projet tourne dans WSL2 mais est accédé depuis un navigateur Windows. Utiliser l'URL **Network** affichée par Vite (ex. `http://172.x.x.x:5173`), pas `localhost`, car WSL2 et Windows ont des piles réseau séparées.

Pas de suite de tests configurée.

## Architecture

**Vite 8 + React 19 + shadcn/ui v4 + Tailwind CSS v4. JavaScript uniquement (pas de TypeScript).**

### État et flux de données

Tout l'état vit dans un seul objet `state` plat dans `App.jsx`. `update(key)` retourne un setter : `(value) => setState(prev => ({ ...prev, [key]: value }))`. Pas de context, pas de store, pas de reducers.

Les valeurs dérivées (`tvaStatus`, `assujetti`, `summary`) sont calculées inline à chaque render. Les composants reçoivent uniquement les props dont ils ont besoin et ne contiennent aucune logique métier.

### Logique métier (`src/lib/`)

`constants.js` est la source unique de vérité pour toutes les données fiscales. Quand les taux changent d'une année à l'autre, **seul ce fichier doit être mis à jour** :
- `ACTIVITY_TYPES` — 4 régimes avec leurs taux (`cotisationsSociales`, `versementLiberatoire`, `abattementIR`, `plafondCA`, `tvaCategory`)
- `TVA_THRESHOLDS` — franchise et `seuilMajore` par catégorie (`vente` / `services`)
- `IR_TRANCHES` — tranches progressives IR (barème 2026)
- `VERSEMENT_LIBERATOIRE_PLAFOND_RFR` — plafond RFR par part fiscale (29 315 €)
- `PURCHASE_CATEGORIES` — catégories d'achats prédéfinies avec taux TVA par défaut

`taxCalculations.js` n'exporte que des fonctions pures :
- `calculateCotisationsSociales(ca, activityTypeId)`
- `calculateVersementLiberatoire(ca, activityTypeId)`
- `calculateBaseImposable(ca, activityTypeId)` — applique l'abattement forfaitaire (minimum garanti 305 €)
- `calculateIRProgressif(revenuImposable, parts)` — retourne `{ impotTotal, impotParTranche, tauxMoyen, tauxMarginal }`
- `getTVAStatus(ca, activityTypeId)` — retourne `{ statut: "franchise" | "depassement_temporaire" | "assujetti", ... }`
- `calculateTVARecuperable(purchases)` — somme la TVA déductible sur les achats
- `calculateFullSummary(...)` — point d'entrée unique utilisé par `App.jsx`
- `isEligibleVersementLiberatoire(rfr, parts)`
- `formatCurrency(amount)` / `formatPercent(rate)` — formateurs locale fr-FR

### Composants shadcn/ui (`src/components/ui/`)

Basés sur **`@base-ui/react`** (pas Radix). Ajouter un nouveau composant : `npx shadcn@latest add <name>`. Variables CSS définies dans `src/index.css` sous un bloc Tailwind v4 `@theme inline`. L'alias `@` pointe vers `src/`.

### Données fiscales France 2026

| Régime | Cotisations | Abattement IR | Versement lib. | Plafond CA |
|--------|------------|---------------|----------------|------------|
| Vente / achat-revente (BIC) | 12.3% | 71% | 1% | 203 100 € |
| Services BIC (artisans) | 21.2% | 50% | 1.7% | 83 600 € |
| Libéral non réglementé BNC | 25.6% | 34% | 2.2% | 83 600 € |
| Libéral réglementé CIPAV | 23.2% | 34% | 2.2% | 83 600 € |

TVA seuils (loi n°2025-1044) : services franchise 37 500 € / majoré 41 250 € — vente franchise 85 000 € / majoré 93 500 €.  
Barème IR 2026 (par part) : 0% → 11% (11 294 €) → 30% (28 797 €) → 41% (82 341 €) → 45% (177 106 €+).