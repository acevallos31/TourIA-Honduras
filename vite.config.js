import { defineConfig } from 'vite';
import {createReadStream} from 'node:fs';
import {copyFile, mkdir} from 'node:fs/promises';
import path from 'node:path';

// Única fuente de los HTML: docs/diagramas. Solo se copian al producto compilado.
const diagramFiles = ['flujo-funcionamiento.html', 'arquitectura-touria.html', 'ARCHIFY-LICENSE.txt', 'ARCHIFY-NOTICE.txt'];
function localDiagrams() {
  let config;
  return {
    name: 'touria-local-diagrams',
    configResolved(value) { config = value; },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url || '').split('?')[0].replace(/^\/diagramas\//, '');
        if (!req.url?.startsWith('/diagramas/') || !diagramFiles.includes(name)) return next();
        res.setHeader('Content-Type', name.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8');
        const stream = createReadStream(path.resolve(config.root, 'docs/diagramas', name));
        stream.on('error', () => { if (!res.headersSent) res.statusCode = 404; res.end('Diagrama no disponible.'); });
        stream.pipe(res);
      });
    },
    async closeBundle() {
      const output = path.resolve(config.root, config.build.outDir, 'diagramas');
      await mkdir(output, {recursive: true});
      for (const name of diagramFiles) await copyFile(path.resolve(config.root, 'docs/diagramas', name), path.join(output, name));
    },
  };
}
export default defineConfig({plugins:[localDiagrams()],server:{port:5173,proxy:{'/api':'http://127.0.0.1:8787'}},build:{outDir:'dist'}});
