// api/loja.js — lista de Livros e Cursos (links de afiliado), guardada no servidor para todos os utilizadores verem.
// GET  /api/loja            → { itens: [...] }                (público)
// POST /api/loja            → substitui a lista; exige o cabeçalho  x-admin-key: <LOJA_ADMIN_KEY>
//      corpo: { itens: [...] }   ou   { verificar: true }  (só confirma a chave)
// Variáveis de ambiente no Vercel (NUNCA no código):
//   LOJA_ADMIN_KEY                        → a sua senha de editor (escolha uma longa)
//   KV_REST_API_URL + KV_REST_API_TOKEN   → base Redis (Upstash, grátis, via Vercel → Storage → Marketplace)
//   (também aceita UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN)
import { createHash, timingSafeEqual } from 'node:crypto';

const CHAVE = 'loja:itens';
const MAX_ITENS = 60;

const urlRedis = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const tokRedis = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(cmd) {
    const r = await fetch(urlRedis(), { method: 'POST', headers: { Authorization: 'Bearer ' + tokRedis(), 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
    if (!r.ok) throw new Error('redis ' + r.status);
    return (await r.json()).result;
}

function chaveOk(recebida) {
    const esperada = process.env.LOJA_ADMIN_KEY;
    if (!esperada || typeof recebida !== 'string' || !recebida) return false;
    const a = createHash('sha256').update(recebida).digest(), b = createHash('sha256').update(esperada).digest();
    return timingSafeEqual(a, b);
}

const txt = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
const httpUrl = (v) => { const s = txt(v, 800); return /^https?:\/\/[^\s<>"']+$/i.test(s) ? s : ''; };

function limpar(itens) {
    if (!Array.isArray(itens)) return null;
    const out = [];
    for (const i of itens.slice(0, MAX_ITENS)) {
        if (!i || typeof i !== 'object') continue;
        const link = httpUrl(i.link), titulo = txt(i.titulo, 120);
        if (!link || !titulo) continue;
        out.push({ tipo: i.tipo === 'curso' ? 'curso' : 'livro', titulo, autor: txt(i.autor, 80), descricao: txt(i.descricao, 240), link, imagem: httpUrl(i.imagem) });
    }
    return out;
}

export default async function handler(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (!urlRedis() || !tokRedis()) { res.status(503).json({ erro: 'nao_configurado' }); return; }
    try {
        if (req.method === 'GET') {
            const bruto = await redis(['GET', CHAVE]);
            let itens = []; try { itens = limpar(JSON.parse(bruto || '[]')) || []; } catch (e) {}
            res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
            res.status(200).json({ itens });
            return;
        }
        if (req.method === 'POST') {
            if (!chaveOk(req.headers['x-admin-key'])) {
                await new Promise(r => setTimeout(r, 800)); // trava tentativas de adivinhar a senha
                res.status(401).json({ erro: 'senha_invalida' });
                return;
            }
            const corpo = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
            if (corpo.verificar) { res.status(200).json({ ok: true }); return; }
            const itens = limpar(corpo.itens);
            if (!itens) { res.status(400).json({ erro: 'itens_invalidos' }); return; }
            await redis(['SET', CHAVE, JSON.stringify(itens)]);
            res.setHeader('Cache-Control', 'no-store');
            res.status(200).json({ ok: true, itens });
            return;
        }
        res.setHeader('Allow', 'GET, POST');
        res.status(405).json({ erro: 'metodo' });
    } catch (e) {
        res.status(500).json({ erro: 'falha' });
    }
}
