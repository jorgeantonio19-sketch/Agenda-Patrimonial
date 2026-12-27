// api/cambio.js — cotações de ~160 moedas (base USD) para o Conversor de Moedas.
// Roda no servidor (Vercel) e guarda 60s em cache de borda. Fonte: open.er-api.com (grátis, sem chave).
// Uso: /api/cambio  →  { base:'USD', atualizado: <ms>, rates:{ EUR:0.93, BRL:5.4, ... } }
export default async function handler(req, res) {
    try {
        const r = await fetch('https://open.er-api.com/v6/latest/USD', { headers: { 'Accept': 'application/json' } });
        if (!r.ok) { res.status(502).json({ error: 'Fonte de câmbio indisponível.', status: r.status }); return; }
        const d = await r.json();
        if (!d || !d.rates) { res.status(502).json({ error: 'Resposta inesperada.' }); return; }
        res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
        res.status(200).json({ base: 'USD', atualizado: Date.now(), fonteAtualizadoEm: d.time_last_update_unix ? d.time_last_update_unix * 1000 : null, rates: d.rates });
    } catch (e) {
        res.status(502).json({ error: 'Falha ao buscar câmbio.' });
    }
}
