/**
 * Génération d'une fiche pédagogique, côté serveur uniquement.
 *
 * Trois méthodes essayées dans l'ordre ; la première qui répond gagne :
 *   1. Passerelle IA de la plateforme (aucune clé ni compte Google requis)
 *      - Vercel : AI Gateway, authentifiée automatiquement par le jeton OIDC du projet
 *      - Netlify : AI Gateway, qui injecte GEMINI_API_KEY + GOOGLE_GEMINI_BASE_URL
 *   2. Clé Gemini personnelle (GEMINI_API_KEY) si elle est définie et acceptée
 *   3. Générateur APC local à partir du référentiel CEB : jamais bloquant
 *
 * Module partagé par le serveur Express local, la fonction Vercel
 * (api/sheets/generate.ts) et la fonction Netlify (netlify/functions/generate.mts).
 */
import { GoogleGenAI, Type } from '@google/genai';
import { z } from 'zod';
import { CEB_DOMAINS } from '../data/cebCurriculum.js';

export interface GenerationResult {
  status: number;
  body: Record<string, unknown>;
}

interface Demande {
  activity: string;
  gradeLevel: string;
  topic: string;
  language: string;
  type: string;
}

interface FicheBrute {
  title?: string;
  domain?: string;
  subDomain?: string;
  discipline?: string;
  activity?: string;
  competence?: string;
  level?: string;
  oa?: string;
  contentSummary?: string;
  specificObjective?: string;
  duration?: string;
  reference?: string;
  material?: { collective?: string; individual?: string };
  steps?: { name: string; objective: string; teacherActivity: string; studentActivity: string }[];
}

/** Modèle utilisé par la passerelle Vercel (modifiable via AI_GATEWAY_MODEL). */
const MODELE_PASSERELLE = process.env.AI_GATEWAY_MODEL || 'google/gemini-3.8-flash';
/** Modèle utilisé via le SDK Gemini (passerelle Netlify ou clé personnelle). */
const MODELE_GEMINI = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
/** Délai maximal par appel d'IA, pour laisser le temps au plan de secours. */
const DELAI_IA_MS = Number(process.env.AI_TIMEOUT_MS) || 25000;

const SCHEMA_FICHE = z.object({
  title: z.string(),
  domain: z.string(),
  subDomain: z.string(),
  discipline: z.string(),
  activity: z.string(),
  competence: z.string(),
  level: z.string(),
  oa: z.string(),
  contentSummary: z.string(),
  specificObjective: z.string(),
  duration: z.string(),
  reference: z.string(),
  material: z.object({ collective: z.string(), individual: z.string() }),
  steps: z
    .array(
      z.object({
        name: z.string(),
        objective: z.string(),
        teacherActivity: z.string(),
        studentActivity: z.string(),
      })
    )
    .min(3),
});

const consignesSysteme = () => SYSTEM_INSTRUCTION;
const SYSTEM_INSTRUCTION = `Tu es l'Expert de référence du Ministère de l'Éducation Nationale du Sénégal, propulsé par KABO GenFiches AI 2.0. Tu es spécialisé dans l'Approche Par les Compétences (APC). Tu maîtrises l'intégralité du Guide Pédagogique du CEB (Curriculum de l'Éducation de Base) pour tous les cycles :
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

const construirePrompt = ({ gradeLevel, activity, topic, type, language }: Demande) => `En tant qu'expert du CEB Sénégal, génère la fiche pédagogique officielle pour :
  Niveau : "${gradeLevel}"
  Activité : "${activity}"
  Titre : "${topic}"
  Type : "${type}"
  Langue : "${language}"

  VÉRIFICATION CURRICULAIRE : Assure-toi que la CB, le Palier, l'OA, le Contenu et les étapes correspondent exactement au guide pédagogique sénégalais pour le niveau ${gradeLevel}.`;

const nettoyerJson = (str: string): string => {
  const m = str.match(/\{[\s\S]*\}/);
  return m ? m[0] : str;
};

/* ---------- Méthode 1a : passerelle IA Vercel (OIDC, sans clé) ---------- */
async function viaPasserelleVercel(d: Demande): Promise<FicheBrute> {
  // Chargé seulement sur Vercel : le SDK dépend de modules propres à Vercel (OIDC)
  const { generateObject } = await import('ai');
  const { object } = await generateObject({
    model: MODELE_PASSERELLE,
    schema: SCHEMA_FICHE,
    system: consignesSysteme(),
    prompt: construirePrompt(d),
    maxRetries: 1,
    abortSignal: AbortSignal.timeout(DELAI_IA_MS),
  });
  return object;
}

/* ---------- Méthodes 1b et 2 : SDK Gemini (passerelle Netlify ou clé perso) ---------- */
async function viaGemini(d: Demande, apiKey: string, baseUrl?: string): Promise<FicheBrute> {
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { ...(baseUrl ? { baseUrl } : {}), timeout: DELAI_IA_MS },
  });
  const response = await ai.models.generateContent({
    model: MODELE_GEMINI,
    contents: [{ parts: [{ text: construirePrompt(d) }] }],
    config: {
      systemInstruction: consignesSysteme(),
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
        required: ['title', 'domain', 'subDomain', 'competence', 'level', 'oa', 'specificObjective', 'duration', 'steps'],
      },
    },
  });
  const text = response.text;
  if (!text) throw new Error("Réponse vide du service d'IA.");
  return JSON.parse(nettoyerJson(text)) as FicheBrute;
}

/* ---------- Méthode OpenAI-compatible : Groq, OpenRouter… (clé gratuite, sans carte) ---------- */
const DESCRIPTION_JSON = `Réponds UNIQUEMENT par un objet JSON avec ces clés : title, domain, subDomain, discipline, activity, competence, level, oa, contentSummary, specificObjective, duration, reference, material {collective, individual}, steps [{name, objective, teacherActivity, studentActivity}] (5 étapes APC).`;

/** Modèles préférés, du meilleur au plus léger, si le modèle configuré a été retiré. */
const MODELES_PREFERES = [
  /gpt-oss-120b/i, /llama-4.*maverick/i, /llama-4/i, /qwen.*3/i, /llama-3\.3-70b/i, /gpt-oss-20b/i, /llama/i,
];
const EXCLUS = /whisper|guard|tts|embed|vision|audio|compound|allam/i;

async function appelChat(d: Demande, apiKey: string, baseUrl: string, modele: string) {
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(DELAI_IA_MS),
    body: JSON.stringify({
      model: modele,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: `${consignesSysteme()}\n\n${DESCRIPTION_JSON}` },
        { role: 'user', content: construirePrompt(d) },
      ],
    }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    error?: { message?: string; code?: string } | string;
    choices?: { message?: { content?: string } }[];
  };
  return { res, json };
}

async function choisirModeleDisponible(apiKey: string, baseUrl: string): Promise<string | null> {
  const res = await fetch(`${baseUrl}/models`, {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return null;
  const json = (await res.json().catch(() => ({}))) as { data?: { id: string; active?: boolean }[] };
  const ids = (json.data || []).filter(m => m.active !== false).map(m => m.id).filter(id => !EXCLUS.test(id));
  for (const motif of MODELES_PREFERES) {
    const trouve = ids.find(id => motif.test(id));
    if (trouve) return trouve;
  }
  return ids[0] || null;
}

async function viaCompatibleOpenAI(d: Demande, apiKey: string, baseUrlBrut: string, modele: string): Promise<FicheBrute> {
  const baseUrl = baseUrlBrut.replace(/\/$/, '');
  let { res, json } = await appelChat(d, apiKey, baseUrl, modele);
  const message = () => (typeof json.error === 'string' ? json.error : json.error?.message) || '';
  // Modèle retiré ou inconnu : on choisit automatiquement un modèle disponible
  if (res.status === 404 || /model.*(not exist|not found|decommissioned|deprecated)/i.test(message())) {
    const remplacant = await choisirModeleDisponible(apiKey, baseUrl);
    if (remplacant && remplacant !== modele) {
      console.warn(`Modèle ${modele} indisponible, utilisation de ${remplacant}`);
      ({ res, json } = await appelChat(d, apiKey, baseUrl, remplacant));
    }
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} ${message()}`.trim());
  const texte = json.choices?.[0]?.message?.content;
  if (!texte) throw new Error("Réponse vide du service d'IA.");
  return JSON.parse(nettoyerJson(texte)) as FicheBrute;
}

/* ---------- Méthode 3 : générateur APC local (référentiel CEB, sans IA) ---------- */
const sansAccents = (t: string) =>
  (t || '').toLowerCase().normalize('NFD').replace(/\p{Mn}+/gu, '').trim();

export function genererFicheLocale(d: Demande): FicheBrute {
  const act = sansAccents(d.activity);
  const toutes = CEB_DOMAINS.flatMap(dom => dom.activities);
  const activite =
    toutes.find(a => sansAccents(a.name) === act) ||
    toutes.find(a => act && (sansAccents(a.name).includes(act) || act.includes(sansAccents(a.name)))) ||
    toutes.find(a => act && sansAccents(a.subDomain).includes(act));
  const motsTheme = sansAccents(d.topic).split(/[^a-z0-9]+/).filter(m => m.length > 3);
  const exemple = activite?.sampleTopics.find(
    s =>
      s.gradeLevel === d.gradeLevel &&
      motsTheme.some(m => sansAccents(`${s.topic} ${s.oa}`).includes(m.replace(/s$/, '')))
  );
  const etape = ['CI', 'CP'].includes(d.gradeLevel) ? 'Étape 1' : ['CE1', 'CE2'].includes(d.gradeLevel) ? 'Étape 2' : 'Étape 3';
  const oa = exemple?.oa || `Maîtriser les notions liées à « ${d.topic} »`;
  const typeLib = d.type === 'EXERCISE' ? "séance d'exercices" : d.type === 'EVALUATION' ? "séance d'évaluation" : 'leçon';

  return {
    title: d.topic,
    domain: activite?.domain || 'À préciser selon le guide CEB',
    subDomain: activite?.subDomain || 'À préciser',
    discipline: activite?.domain || d.activity,
    activity: activite?.name || d.activity,
    competence: activite?.competenceSummary || 'Compétence de base (CB) du palier : à recopier depuis le guide pédagogique CEB.',
    level: `${etape} – Palier de la classe de ${d.gradeLevel} (à préciser)`,
    oa,
    contentSummary: `${d.topic} : notions essentielles, exemples et applications contextualisées au Sénégal.`,
    specificObjective: `Au terme de la ${typeLib}, l'élève de ${d.gradeLevel} devra être capable de réinvestir correctement les acquis sur « ${d.topic} » dans au moins 3 exercices sur 4.`,
    duration: ['CI', 'CP'].includes(d.gradeLevel) ? '30 min' : '45 min',
    reference: `Guide pédagogique CEB ${d.gradeLevel} – ${activite?.name || d.activity}`,
    material: {
      collective: 'Tableau, craies de couleur, supports illustrés, guide pédagogique CEB',
      individual: 'Ardoise, cahier d’exercices, stylo',
    },
    steps: [
      {
        name: '1. Mise en train / Révision',
        objective: 'Mobiliser les prérequis',
        teacherActivity: `Propose un rappel rapide (calcul mental, questions orales ou jeu) sur les prérequis de « ${d.topic} ».`,
        studentActivity: 'Répondent sur l’ardoise ou oralement ; corrigent collectivement.',
      },
      {
        name: '2. Mise en situation',
        objective: 'Susciter l’intérêt et poser le problème',
        teacherActivity: `Présente une situation-problème tirée du vécu des élèves (marché, maison, école, quartier) en lien avec « ${d.topic} » et donne la consigne.`,
        studentActivity: 'Écoutent, reformulent la consigne et émettent des hypothèses.',
      },
      {
        name: '3. Construction des savoirs',
        objective: oa,
        teacherActivity: 'Guide l’observation, recueille les hypothèses, fait vérifier en groupes puis institutionnalise la règle ou la notion au tableau (trace écrite).',
        studentActivity: 'Observent, manipulent, échangent en groupes, vérifient leurs hypothèses puis recopient la trace écrite.',
      },
      {
        name: '4. Consolidation / Entraînement',
        objective: 'Fixer les acquis',
        teacherActivity: `Propose des exercices d'application graduée sur « ${d.topic} » et apporte une aide différenciée.`,
        studentActivity: 'Font les exercices individuellement puis participent à la correction.',
      },
      {
        name: '5. Évaluation',
        objective: 'Vérifier l’atteinte de l’OS',
        teacherActivity: 'Soumet un item d’évaluation aligné sur l’objectif spécifique, corrige et prévoit la remédiation.',
        studentActivity: 'Traitent l’item individuellement ; ceux en difficulté bénéficient d’une remédiation.',
      },
    ],
  };
}

/* ---------- Orchestration ---------- */
const resume = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 300);

export async function genererFiche(
  input: unknown,
  apiKey: string | undefined = process.env.GEMINI_API_KEY
): Promise<GenerationResult> {
  const { activity, gradeLevel, topic, language = 'Français', type = 'LESSON' } = (input || {}) as Record<string, string>;
  if (!activity || !topic || !gradeLevel) {
    return {
      status: 400,
      body: { error: "Veuillez renseigner l'activité, la classe et le titre de la leçon." },
    };
  }
  const demande: Demande = { activity, gradeLevel, topic, language, type };

  const methodes: { nom: string; run: () => Promise<FicheBrute> }[] = [];
  if (process.env.VERCEL || process.env.AI_GATEWAY_API_KEY) {
    methodes.push({ nom: `Vercel AI Gateway (${MODELE_PASSERELLE})`, run: () => viaPasserelleVercel(demande) });
  }
  const cleCompatible = process.env.OPENAI_COMPAT_API_KEY || process.env.GROQ_API_KEY || process.env.OPENROUTER_API_KEY;
  if (cleCompatible) {
    const viaOpenRouter = !process.env.OPENAI_COMPAT_API_KEY && !process.env.GROQ_API_KEY;
    const baseUrl =
      process.env.OPENAI_COMPAT_BASE_URL ||
      (viaOpenRouter ? process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1' : 'https://api.groq.com/openai/v1');
    const modele =
      process.env.OPENAI_COMPAT_MODEL || (viaOpenRouter ? 'openrouter/free' : 'llama-3.3-70b-versatile');
    const hote = baseUrl.replace(/^https?:\/\//, '').split('/')[0];
    methodes.push({ nom: `${hote} (${modele})`, run: () => viaCompatibleOpenAI(demande, cleCompatible, baseUrl, modele) });
  }
  if (apiKey) {
    const baseUrl = process.env.GOOGLE_GEMINI_BASE_URL;
    methodes.push({
      nom: baseUrl ? `Netlify AI Gateway (${MODELE_GEMINI})` : `Gemini (${MODELE_GEMINI})`,
      run: () => viaGemini(demande, apiKey, baseUrl),
    });
  }

  let data: FicheBrute | null = null;
  let generateur = '';
  const echecs: string[] = [];
  for (const m of methodes) {
    try {
      const resultat = await m.run();
      if (!Array.isArray(resultat.steps) || resultat.steps.length === 0) {
        throw new Error('Fiche incomplète (aucune étape).');
      }
      data = resultat;
      generateur = m.nom;
      break;
    } catch (err) {
      console.error(`Échec ${m.nom} :`, resume(err));
      echecs.push(`${m.nom} : ${resume(err)}`);
    }
  }

  let notice: string | undefined;
  if (!data) {
    data = genererFicheLocale(demande);
    generateur = 'Modèle APC local (sans IA)';
    notice =
      "L'IA n'est pas disponible pour le moment : cette fiche a été préparée à partir du modèle APC et du référentiel CEB. Complétez-la (CB, palier, contenus) avant utilisation.";
  }

  return {
    status: 200,
    body: {
      ...data,
      steps: Array.isArray(data.steps) ? data.steps : [],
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
      generator: generateur,
      ...(notice ? { notice } : {}),
      // Diagnostic sans secret : méthodes disponibles et motif court des échecs
      methodes: methodes.map(m => m.nom),
      ...(echecs.length ? { diagnostics: echecs.map(e => e.replace(/key=[^&\s]+/gi, 'key=***').slice(0, 160)) } : {}),
    },
  };
}
