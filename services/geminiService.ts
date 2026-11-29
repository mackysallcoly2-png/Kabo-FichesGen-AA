import { PedagogicalSheet, GenerationRequest, SheetType } from '../types';

export const generatePedagogicalSheet = async (
  request: GenerationRequest & { type?: SheetType }
): Promise<PedagogicalSheet> => {
  const response = await fetch('/api/sheets/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error || "Erreur lors de la communication avec le serveur pédagogique."
    );
  }

  return data as PedagogicalSheet;
};
