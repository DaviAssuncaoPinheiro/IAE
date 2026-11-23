// GET /api/status → informa se o modo "IA de verdade" está disponível (chave configurada no servidor).
export function GET() {
  return Response.json(
    { iaReal: Boolean(process.env.ANTHROPIC_API_KEY) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
