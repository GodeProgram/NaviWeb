import { existsSync, readdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { nombreWeb } from './src/scripts/nombre-web.js';

// Da a las copias de dist/musica el nombre seguro con el que las pide la página.
// Los originales de public/musica no se tocan.
const nombresSeguros = {
  name: 'naviweb:nombres-seguros',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const recorrer = (carpeta) => {
        for (const e of readdirSync(carpeta, { withFileTypes: true })) {
          const destino = join(carpeta, nombreWeb(e.name));
          if (nombreWeb(e.name) !== e.name) renameSync(join(carpeta, e.name), destino);
          if (e.isDirectory()) recorrer(destino);
        }
      };
      const musica = join(fileURLToPath(dir), 'musica');
      if (existsSync(musica)) recorrer(musica);
    },
  },
};

export default defineConfig({
  devToolbar: { enabled: false },
  integrations: [nombresSeguros],
  // Las teles suelen llevar un navegador antiguo: compilamos para ellas.
  vite: { build: { target: 'chrome64', cssTarget: 'chrome64' } },
});
