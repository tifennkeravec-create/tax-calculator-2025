
## Commands

```bash
npm run dev      # Démarre le serveur de dev sur le port 5173 (host: true — accessible sur toutes les interfaces)
npm run build    # Build de production → dist/
npm run preview  # Sert le build de production localement
npm run lint     # ESLint
```

**WSL2 :** Le projet tourne dans WSL2 mais est accédé depuis un navigateur Windows. Utiliser l'URL **Network** affichée par Vite (ex. `http://172.x.x.x:5173`), pas `localhost`, car WSL2 et Windows ont des piles réseau séparées.

Pas de suite de tests configurée.