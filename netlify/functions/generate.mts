/**
 * Fonction Netlify : POST /api/sheets/generate (voir la redirection dans netlify.toml)
 * Même logique que le serveur Express local (server/generateSheet.ts).
 * Variable d'environnement requise sur Netlify : GEMINI_API_KEY.
 */
import { genererFiche } from '../../server/generateSheet.js';

export default async (request: Request): Promise<Response> => {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Méthode non autorisée.' }, { status: 405 });
  }
  const input = await request.json().catch(() => ({}));
  const result = await genererFiche(input);
  return Response.json(result.body, { status: result.status });
};
