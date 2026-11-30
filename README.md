# KABO GenFiches AI 2.0

Plateforme web de conception de fiches pédagogiques conformes au Curriculum de l'Éducation de Base (CEB / APC) du Sénégal.

## Génération : trois méthodes, jamais bloquante

| Ordre | Méthode | Clé nécessaire ? |
|---|---|---|
| 1 | **Passerelle IA de la plateforme** : Vercel AI Gateway (jeton OIDC automatique) ou Netlify AI Gateway (variables injectées automatiquement) | Non |
| 2 | Clé Gemini personnelle `GEMINI_API_KEY` | Oui (optionnelle) |
| 3 | **Modèle APC local** construit à partir du référentiel CEB (`data/cebCurriculum.ts`) | Non : fonctionne toujours |

Modèle par défaut : Gemini 3.8 Flash (`AI_GATEWAY_MODEL` / `GEMINI_MODEL` pour changer). La fiche indique la méthode utilisée (`generator`) ; un bandeau prévient l'enseignant si elle vient du modèle local.

⚠️ **Netlify** : ne définissez pas `GEMINI_API_KEY` vous-même, sinon Netlify n'injecte plus la passerelle.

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
| `server/generateSheet.ts` | Orchestration des trois méthodes (logique unique) |
| `server.ts` | Serveur Express local (`/api/sheets/generate`) |
| `api/sheets/generate.ts` | Fonction **Vercel** (même logique) |
| `netlify/functions/generate.mts` | Fonction **Netlify** (même logique) |

## Déploiement

Aucune variable obligatoire.

- **Vercel** : `vercel.json` (Vite, sortie `dist`, réécriture des pages vers `index.html`, fonctions `api/`). La passerelle IA utilise les crédits AI Gateway de l'équipe Vercel.
- **Netlify** : `netlify.toml` (build, fonction, redirections). La passerelle IA utilise les crédits du compte Netlify.
