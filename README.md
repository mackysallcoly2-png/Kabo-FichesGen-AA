# KABO GenFiches AI 2.0

Plateforme web de conception de fiches pédagogiques conformes au Curriculum de l'Éducation de Base (CEB / APC) du Sénégal.

## Génération : quatre méthodes, jamais bloquante

| Ordre | Méthode | Clé nécessaire ? |
|---|---|---|
| 1 | **Passerelle IA de la plateforme** : Vercel AI Gateway (jeton OIDC automatique) ou Netlify AI Gateway (variables injectées automatiquement) | Non |
| 2 | **Groq** (`GROQ_API_KEY`, modèle Llama 3.3 70B) ou **OpenRouter** (`OPENROUTER_API_KEY`, modèles gratuits) | Clé gratuite, sans carte |
| 3 | Clé Gemini personnelle `GEMINI_API_KEY` | Oui (optionnelle) |
| 4 | **Modèle APC local** construit à partir du référentiel CEB (`data/cebCurriculum.ts`) | Non : fonctionne toujours |

Modèles par défaut : Gemini 3.8 Flash (passerelles), `llama-3.3-70b-versatile` (Groq), `openrouter/free` (OpenRouter). Variables pour changer : `AI_GATEWAY_MODEL`, `GEMINI_MODEL`, `OPENAI_COMPAT_MODEL` (+ `OPENAI_COMPAT_BASE_URL` / `OPENAI_COMPAT_API_KEY` pour tout service compatible OpenAI). La réponse indique `methodes` (disponibles) et `diagnostics` (motif court des échecs, sans secret). La fiche indique la méthode utilisée (`generator`) ; un bandeau prévient l'enseignant si elle vient du modèle local.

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
