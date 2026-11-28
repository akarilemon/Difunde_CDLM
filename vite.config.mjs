import { defineConfig } from 'vite';
import { extensions, classicEmberSupport, ember } from '@embroider/vite';
import { babel } from '@rollup/plugin-babel';

export default defineConfig({
  // Rutas relativas: la app funciona en https://<usuario>.github.io/<repo>/
  // y también en un dominio propio, sin depender del nombre del repositorio.
  base: './',
  plugins: [
    classicEmberSupport(),
    ember(),
    // extra plugins here
    babel({
      babelHelpers: 'runtime',
      extensions,
    }),
  ],
});
