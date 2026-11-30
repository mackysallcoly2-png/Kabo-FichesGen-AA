/**
 * Fonction Vercel : POST /api/sheets/generate
 * Même logique que le serveur Express local (server/generateSheet.ts).
 * Variable d'environnement requise sur Vercel : GEMINI_API_KEY.
 */
import { genererFiche } from '../../server/generateSheet.js';

export async function POST(request: Request): Promise<Response> {
  const input = await request.json().catch(() => ({}));
  const result = await genererFiche(input);
  return Response.json(result.body, { status: result.status });
}
