const CACHE_NAME = 'agenda-patrimonial-v35-13';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png',
  './capa-dinheiro-sem-fronteiras.jpg',
  './style.css',
  './js/estado.js',
  './js/persistencia.js',
  './js/rendaFixa.js',
  './js/watchlist.js',
  './js/precos.js',
  './js/totais.js',
  './js/agenda.js',
  './js/grafico.js',
  './js/backup.js',
  './js/simulador.js',
  './js/rolagem.js',
  './js/juros.js',
  './js/menu.js',
  './js/rendimentos.js',
  './js/relatorio.js',
  './js/rentabilidade.js',
  './js/loja.js', './js/carteiras.js',
    './js/idioma.js', './js/reserva.js', './js/layout.js', './js/copiar.js', './js/renomear.js', './js/calculadoras.js', './js/numeros.js',
  './js/estilos.js', './js/bolsas.js',
  './js/dicionario.js',
  './js/atualizar.js',
  './js/ativo.js',
  './js/app.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Cachear cada ficheiro individualmente: se um falhar, os outros
      // continuam a ser guardados (antes, um 404 num só ficheiro
      // abortava TODA a instalação e o SW nunca ativava).
      const resultados = await Promise.allSettled(
        ASSETS.map((asset) => cache.add(asset))
      );
      resultados.forEach((r, i) => {
        if (r.status === 'rejected') {
          console.warn('[SW] Falhou ao cachear:', ASSETS[i], r.reason);
        } else {
          console.log('[SW] Cacheado com sucesso:', ASSETS[i]);
        }
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    }).then(() => self.clients.claim())
     .then(() => {
       // NOVO: assim que este SW passa a controlar as páginas já abertas,
       // avisa cada uma delas para recarregar sozinha. Sem isto, no iOS
       // era preciso fechar e reabrir a app 2 vezes pra ver a atualização
       // — a página antiga continuava viva, só controlada pelo SW novo,
       // mas sem os ficheiros JS novos em memória até um refresh.
       return self.clients.matchAll({ type: 'window' }).then((clients) => {
         clients.forEach((client) => client.postMessage({ type: 'SW_ATUALIZADO' }));
       });
     })
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Só intercetar pedidos GET do mesmo domínio, e NUNCA cachear chamadas
  // à nossa própria API (/api/preco etc.) — essas têm de ir sempre à rede
  // para trazer cotações atualizadas. Sem esta exclusão, a URL relativa
  // /api/preco?symbol=PETR4.SA era tratada como "mesmo domínio" e ficava
  // presa no cache-first, servindo o mesmo preço antigo para sempre.
  if (
    e.request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      // Não está em cache: vai à rede e, se for um dos ASSETS,
      // guarda para a próxima vez ficar disponível offline.
      return fetch(e.request).then((networkResponse) => {
        if (networkResponse && networkResponse.ok) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        }
        return networkResponse;
      }).catch(() => {
        // Offline e sem cache: se pediu uma página, devolve o index.html
        // como fallback para a app pelo menos abrir.
        if (e.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
