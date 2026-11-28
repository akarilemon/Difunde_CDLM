import Service, { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { waitForPromise } from '@ember/test-waiters';

/**
 * Orquesta el guardado de flyers en el historial: dibuja la miniatura y
 * persiste los datos con el servicio `storage`.
 *
 * `estado` puede ser: 'inactivo' | 'guardando' | 'guardado' | 'error'.
 */
export default class HistorialService extends Service {
  @service renderer;
  @service storage;

  @tracked estado = 'inactivo';

  /**
   * Guarda el diseño en el historial. Nunca lanza: devuelve el diseño
   * guardado, o `null` si no fue posible guardarlo.
   */
  registrar(diseno) {
    return waitForPromise(this.#registrar(diseno));
  }

  async #registrar(diseno) {
    if (!diseno) return null;
    this.estado = 'guardando';
    try {
      const miniatura = await this.renderer.generarMiniatura(diseno, 240);
      const guardado = this.storage.guardar({
        ...diseno,
        miniatura,
        creadoEn: Date.now(),
      });
      this.estado = guardado ? 'guardado' : 'error';
      return guardado;
    } catch {
      this.estado = 'error';
      return null;
    }
  }

  reiniciarEstado() {
    this.estado = 'inactivo';
  }
}
