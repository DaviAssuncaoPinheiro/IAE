// GET /api/status → informa se o modo "IA de verdade" (Gemini) está disponível.
export function GET() {
  return Response.json(
    { iaReal: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY), provedor: 'Gemini' },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
