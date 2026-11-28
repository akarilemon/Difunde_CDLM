import { module, test } from 'qunit';
import {
  visit,
  click,
  fillIn,
  currentURL,
  waitUntil,
  find,
} from '@ember/test-helpers';
import { setupApplicationTest } from 'difunde-cdlm/tests/helpers';
import { STORAGE_KEY } from 'difunde-cdlm/services/storage';

async function crearFlyer(titulo) {
  await visit('/');
  await click('[data-test-btn-crear-diseno]');
  await click('[data-test-tarjeta-tipo="evento"]');
  await click('[data-test-btn-siguiente]');
  await fillIn('[data-test-input-titulo]', titulo);
  await fillIn('[data-test-input-fecha]', '2026-12-05');
  await fillIn('[data-test-input-lugar]', 'Casa de la Mujer');
  await click('[data-test-btn-siguiente]');
  await click('[data-test-btn-siguiente]');
}

module('Acceptance | historial de flyers', function (hooks) {
  setupApplicationTest(hooks);

  hooks.beforeEach(function () {
    window.localStorage.removeItem(STORAGE_KEY);
  });

  hooks.afterEach(function () {
    window.localStorage.removeItem(STORAGE_KEY);
  });

  test('el flyer se guarda solo al llegar a la vista previa y se puede abrir desde el inicio', async function (assert) {
    await visit('/');
    assert.dom('[data-test-historial-vacio]').exists('Empieza vacío');

    await crearFlyer('Taller de bordado');
    assert.strictEqual(currentURL(), '/nuevo/vista-previa');

    await waitUntil(() => find('[data-test-historial-guardado]'));
    assert.dom('[data-test-historial-guardado]').exists('Avisa que se guardó');

    // Volver al inicio: aparece en el historial sin haber compartido nada
    await click('[data-test-link-inicio]');
    assert.dom('[data-test-historial-vacio]').doesNotExist();
    assert
      .dom('[data-test-historial-item]')
      .exists({ count: 1 }, 'Hay un flyer en el historial');
    assert
      .dom('[data-test-historial-item] .historial-titulo')
      .hasText('Taller de bordado');

    // Abrirlo desde el historial
    await click('[data-test-abrir-diseno]');
    assert.dom('[data-test-vista-compartir]').exists();
    assert.dom('[data-test-vista-canvas] canvas').exists();
    assert.dom('[data-test-boton-descargar]').exists();
  });

  test('volver atrás y corregir el flyer actualiza la misma entrada', async function (assert) {
    await crearFlyer('Primera versión');
    await waitUntil(() => find('[data-test-historial-guardado]'));

    await click('[data-test-btn-corregir-datos]');
    await fillIn('[data-test-input-titulo]', 'Versión corregida');
    await click('[data-test-btn-siguiente]');
    await click('[data-test-btn-siguiente]');
    await waitUntil(() => find('[data-test-historial-guardado]'));

    await click('[data-test-link-inicio]');
    assert.dom('[data-test-historial-item]').exists({ count: 1 });
    assert.dom('.historial-titulo').hasText('Versión corregida');
  });

  test('un flyer del historial se puede eliminar', async function (assert) {
    await crearFlyer('Para borrar');
    await waitUntil(() => find('[data-test-historial-guardado]'));
    await click('[data-test-link-inicio]');

    await click('[data-test-eliminar-diseno]');
    assert.dom('[data-test-historial-vacio]').exists();
  });
});
