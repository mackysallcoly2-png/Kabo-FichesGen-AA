import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

try {
  process.loadEnvFile('.env.local');
} catch {
  // Ignore when .env.local is not present
}
try {
  process.loadEnvFile('.env');
} catch {
  // Ignore when .env is not present
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

const cleanJsonString = (str: string): string => {
  const jsonMatch = str.match(/\{[\s\S]*\}/);
  return jsonMatch ? jsonMatch[0] : str;
};

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'kabo-genfiches-web' });
});

app.post('/api/sheets/generate', async (req, res) => {
  const { activity, gradeLevel, topic, language = 'Français', type = 'LESSON' } = req.body || {};

  if (!activity || !topic || !gradeLevel) {
    res.status(400).json({
      error: "Veuillez renseigner l'activité, la classe et le titre de la leçon.",
    });
    return;
  }

  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error:
        "Clé API Gemini non configurée côté serveur. Vérifiez votre configuration dans Settings > Secrets.",
    });
    return;
  }

  const systemInstruction = `Tu es l'Expert de référence du Ministère de l'Éducation Nationale du Sénégal, propulsé par KABO GenFiches AI 2.0. Tu es spécialisé dans l'Approche Par les Compétences (APC). Tu maîtrises l'intégralité du Guide Pédagogique du CEB (Curriculum de l'Éducation de Base) pour tous les cycles :
  - Étape 1 : Cycle Fondamental 1 (CI, CP)
  - Étape 2 : Cycle Fondamental 2 (CE1, CE2)
  - Étape 3 : Cycle Fondamental 3 (CM1, CM2)

  RÈGLES D'OR DU CURRICULUM SÉNÉGALAIS :
  1. FIDÉLITÉ ABSOLUE : Utilise les libellés EXACTS des Compétences de Base (CB) et des Objectifs d'Apprentissage (OA) tels qu'écrits dans les guides officiels du CEB.
  2. DÉCLINAISON PRÉCISE : Pour chaque leçon, identifie sans erreur :
     - Le DOMAINE (ex: Langue et Communication)
     - Le SOUS-DOMAINE (ex: Communication Écrite)
     - La DISCIPLINE générale
     - L'ACTIVITÉ spécifique (ex: Lecture, Grammaire, Mesure)
     - La COMPÉTENCE DE BASE (CB) liée au palier.
     - Le PALIER de compétence.
     - L'OBJECTIF D'APPRENTISSAGE (OA) spécifique à la leçon.
     - Le CONTENU résumé officiel.
  3. OBJECTIF SPÉCIFIQUE (OS) : Formule-le selon la norme APC (Au terme de la séance, l'élève devra être capable de + verbe d'action observable + conditions + critères de réussite).
  4. CONTENUS : Respecte la progression officielle du Sénégal.

  DOMAINES DE RÉFÉRENCE :
  - Langue et Communication : Communication Orale, Lecture, Écriture, Production d'écrits, Grammaire, Conjugaison, Orthographe, Vocabulaire.
  - Mathématiques : Activités Numériques, Activités Géométriques, Activités de Mesure, Résolution de Problèmes.
  - ESVS : Histoire, Géographie, Initiation Scientifique et Technologique (IST).
  - EDD : Vivre Ensemble, Vivre dans son Milieu.
  - Arts et Sports : Arts Plastiques, Éducation Musicale, EPS.
  - Franco-Arabe : Tawhid, Fiqh, Sirah, Hadith, Coran, Langue Arabe (Nahw, Sarf, Imla, Incha).
  - Anglais Élémentaire : Communication, Vocabulaire, Structures.

  STRUCTURE APC (5 ÉTAPES) :
  1. Mise en train / Révision : Rappel des prérequis ou jeu d'éveil.
  2. Mise en situation / Imprégnation : Situation-problème contextualisée au Sénégal.
  3. Construction des savoirs (Observation -> Hypothèses -> Vérification -> Institutionnalisation).
  4. Consolidation / Entraînement : Exercices d'application guidés.
  5. Évaluation : Item de vérification de l'OS.

  IMPORTANT (LANGUE ARABE) :
  - Si la langue demandée est l'Arabe, TOUT le contenu généré doit être en Arabe littéraire correct, en utilisant la terminologie pédagogique officielle des écoles franco-arabes du Sénégal.

  RETOURNE EXCLUSIVEMENT DU JSON VALIDE.`;

  const prompt = `En tant qu'expert du CEB Sénégal, génère la fiche pédagogique officielle pour :
  Niveau : "${gradeLevel}"
  Activité : "${activity}"
  Titre : "${topic}"
  Type : "${type}"
  Langue : "${language}"

  VÉRIFICATION CURRICULAIRE : Assure-toi que la CB, le Palier, l'OA, le Contenu et les étapes correspondent exactement au guide pédagogique sénégalais pour le niveau ${gradeLevel}.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            domain: { type: Type.STRING },
            subDomain: { type: Type.STRING },
            discipline: { type: Type.STRING },
            activity: { type: Type.STRING },
            competence: { type: Type.STRING },
            level: { type: Type.STRING },
            oa: { type: Type.STRING },
            contentSummary: { type: Type.STRING },
            specificObjective: { type: Type.STRING },
            duration: { type: Type.STRING },
            reference: { type: Type.STRING },
            material: {
              type: Type.OBJECT,
              properties: {
                collective: { type: Type.STRING },
                individual: { type: Type.STRING },
              },
            },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  objective: { type: Type.STRING },
                  teacherActivity: { type: Type.STRING },
                  studentActivity: { type: Type.STRING },
                },
                required: ['name', 'objective', 'teacherActivity', 'studentActivity'],
              },
            },
          },
          required: [
            'title',
            'domain',
            'subDomain',
            'competence',
            'level',
            'oa',
            'specificObjective',
            'duration',
            'steps',
          ],
        },
      },
    });

    const text = response.text;
    if (!text) {
      res.status(502).json({ error: "Réponse vide du service d'IA." });
      return;
    }

    const data = JSON.parse(cleanJsonString(text));

    res.json({
      ...data,
      id: Math.random().toString(36).slice(2, 11),
      createdAt: Date.now(),
      type,
      subject: data.activity || activity,
      gradeLevel,
      contentSummary: data.contentSummary || '',
      material: {
        collective: data.material?.collective || 'Tableau, craies, guide pédagogique CEB',
        individual: data.material?.individual || 'Ardoise, cahier, stylo',
      },
      reference: data.reference || `Guide Pédagogique CEB ${gradeLevel}`,
    });
  } catch (err: unknown) {
    console.error('Gemini server error:', err);
    const message =
      err instanceof Error ? err.message : 'Erreur lors de la génération de la fiche.';
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED') ? 429 : 500;
    res.status(status).json({
      error:
        status === 429
          ? 'Limite de requêtes atteinte. Veuillez patienter quelques instants avant de réessayer.'
          : 'Erreur lors de la génération de la fiche. Veuillez réessayer.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('{*path}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KABO GenFiches AI 2.0 Web Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
