import Route from '@ember/routing/route';
import { service } from '@ember/service';

export default class NuevoVistaPreviaRoute extends Route {
  @service wizard;
  @service router;
  @service storage;
  @service historial;

  beforeModel() {
    if (!this.wizard.esValidoPaso(2)) {
      this.router.replaceWith('nuevo.datos');
      return;
    }
    if (!this.wizard.esValidoPaso(3)) {
      this.router.replaceWith('nuevo.plantilla');
      return;
    }
    // El id se asigna aquí, de forma síncrona, para que guardar
    // automáticamente y luego pulsar "Compartir" actualice la misma entrada
    // del historial en lugar de crear un duplicado.
    if (!this.wizard.id) {
      this.wizard.id = this.storage.generarId();
    }
  }

  setupController(controller, model) {
    super.setupController(controller, model);
    // Cada flyer que llega a la vista previa queda guardado en el historial.
    this.historial.registrar(this.wizard.borrador);
  }

  resetController(controller, isExiting) {
    super.resetController(controller, isExiting);
    if (isExiting) {
      this.historial.reiniciarEstado();
    }
  }
}
