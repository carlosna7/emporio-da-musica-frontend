// Encaminha o chat para a API do Emilio pelo servidor: o token da API nunca chega ao navegador.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ detail: 'Método não permitido.' });
  const backend = (process.env.BACKEND_URL || 'https://emporio-da-musica-backend.vercel.app').replace(/\/$/, '');
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.API_TOKEN) headers.Authorization = `Bearer ${process.env.API_TOKEN}`;
  try {
    const resposta = await fetch(`${backend}/chat`, { method: 'POST', headers, body: JSON.stringify(req.body ?? {}) });
    res.status(resposta.status).json(await resposta.json());
  } catch {
    res.status(502).json({ detail: 'API do Emilio indisponível.' });
  }
}
