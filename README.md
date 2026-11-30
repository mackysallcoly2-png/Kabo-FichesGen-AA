# KABO GenFiches AI 2.0

Plateforme web de conception de fiches pédagogiques conformes au Curriculum de l'Éducation de Base (CEB / APC) du Sénégal. La génération par IA utilise Gemini **côté serveur** : la clé n'est jamais envoyée au navigateur.

## Développement local

```bash
npm install
echo "GEMINI_API_KEY=votre_cle" > .env.local
npm run dev        # http://localhost:3000 (Express + Vite)
npm run lint       # vérification des types
npm run build      # production -> dist/
```

## Architecture

| Élément | Rôle |
|---|---|
| `server/generateSheet.ts` | Appel Gemini et validation (logique unique) |
| `server.ts` | Serveur Express local (`/api/sheets/generate`) |
| `api/sheets/generate.ts` | Fonction **Vercel** (même logique) |
| `netlify/functions/generate.mts` | Fonction **Netlify** (même logique) |

## Déploiement

Variable d'environnement obligatoire sur chaque plateforme : **`GEMINI_API_KEY`**.

- **Vercel** : `vercel.json` (Vite, sortie `dist`, réécriture des pages vers `index.html`, fonctions `api/`). Clé : *Settings → Environment Variables*, puis redéployer.
- **Netlify** : `netlify.toml` (build, fonction, redirections). Clé : *Project configuration → Environment variables*, puis redéployer.
