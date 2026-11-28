import { module, test } from 'qunit';
import { setupTest } from 'difunde-cdlm/tests/helpers';
import { MAX_HISTORIAL, STORAGE_KEY } from 'difunde-cdlm/services/storage';

function crearDiseno(i) {
  return {
    id: `diseno-${i}`,
    tipo: 'aviso',
    titulo: `Aviso ${i}`,
    fecha: '2026-10-01',
    lugar: 'CDLM',
    plantillaId: 'conferencia-coral',
    miniatura: 'data:image/jpeg;base64,abc',
    creadoEn: 1000 + i,
  };
}

module('Unit | Service | storage', function (hooks) {
  setupTest(hooks);

  hooks.beforeEach(function () {
    window.localStorage.removeItem(STORAGE_KEY);
  });

  hooks.afterEach(function () {
    window.localStorage.removeItem(STORAGE_KEY);
  });

  test('guarda, lista, limita el historial y descarta JSON corrupto', function (assert) {
    const storage = this.owner.lookup('service:storage');

    window.localStorage.setItem(STORAGE_KEY, '{json-corrupto');
    assert.deepEqual(
      storage.listar(),
      [],
      'Descarta JSON corrupto y devuelve []',
    );

    const total = MAX_HISTORIAL + 2;
    for (let i = 1; i <= total; i++) {
      storage.guardar(crearDiseno(i));
    }

    const lista = storage.listar();
    assert.strictEqual(
      lista.length,
      MAX_HISTORIAL,
      `Recorta a ${MAX_HISTORIAL} elementos como máximo`,
    );
    assert.strictEqual(
      lista[0].id,
      `diseno-${total}`,
      'Inserta el más reciente al inicio',
    );
    assert.strictEqual(
      storage.obtener(`diseno-${total}`).titulo,
      `Aviso ${total}`,
    );
    assert.strictEqual(
      storage.obtener('diseno-1'),
      null,
      'El más antiguo se descarta al llegar al límite',
    );

    storage.eliminar(`diseno-${total}`);
    assert.strictEqual(storage.obtener(`diseno-${total}`), null);
  });

  test('guardar con un id existente actualiza la entrada sin duplicarla', function (assert) {
    const storage = this.owner.lookup('service:storage');

    storage.guardar(crearDiseno(1));
    storage.guardar({ ...crearDiseno(1), titulo: 'Título corregido' });

    const lista = storage.listar();
    assert.strictEqual(lista.length, 1, 'No se duplica');
    assert.strictEqual(lista[0].titulo, 'Título corregido');
  });

  test('guardar devuelve null si el navegador no permite escribir', function (assert) {
    const storage = this.owner.lookup('service:storage');
    const original = Storage.prototype.setItem;

    Storage.prototype.setItem = function () {
      throw new DOMException('bloqueado', 'SecurityError');
    };
    try {
      assert.strictEqual(
        storage.guardar(crearDiseno(1)),
        null,
        'Informa que no se guardó',
      );
    } finally {
      Storage.prototype.setItem = original;
    }
  });
});
