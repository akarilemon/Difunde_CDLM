import Component from '@glimmer/component';
import { service } from '@ember/service';
import { LinkTo } from '@ember/routing';
import PasoIndicador from 'difunde-cdlm/components/paso-indicador';
import VistaCanvas from 'difunde-cdlm/components/vista-canvas';
import BotonCompartir from 'difunde-cdlm/components/boton-compartir';

export default class NuevoVistaPreviaTemplate extends Component {
  @service wizard;
  @service historial;

  get guardando() {
    return this.historial.estado === 'guardando';
  }

  get guardado() {
    return this.historial.estado === 'guardado';
  }

  get fallo() {
    return this.historial.estado === 'error';
  }

  alGuardarEnHistorial = (guardado) => {
    if (guardado && guardado.id) {
      this.wizard.id = guardado.id;
    }
  };

  <template>
    <div class="paso-vista" data-test-paso-4>
      <div class="paso-barra-superior">
        <LinkTo
          @route="nuevo.plantilla"
          class="btn btn-fantasma btn-regresar"
          data-test-btn-atras
        >
          ← Anterior
        </LinkTo>
      </div>

      <PasoIndicador @paso={{4}} />

      <div class="paso-tarjeta">
        <h1 class="paso-titulo">Vista previa de tu diseño</h1>
        <p class="paso-instruccion">
          Revisa que toda la información sea correcta antes de compartir o
          descargar la imagen.
        </p>

        <div class="vista-previa-marco">
          <VistaCanvas @diseno={{this.wizard.borrador}} />
        </div>

        <div class="estado-historial" role="status" data-test-estado-historial>
          {{#if this.guardando}}
            <span>Guardando en tu historial…</span>
          {{else if this.guardado}}
            <span data-test-historial-guardado>
              💜 Guardado en tu historial.
            </span>
            <LinkTo @route="index" class="estado-historial-enlace">
              Ver mis diseños
            </LinkTo>
          {{else if this.fallo}}
            <span class="estado-historial-error">
              No se pudo guardar en el historial (almacenamiento lleno o
              bloqueado). Aún puedes compartir o descargar la imagen.
            </span>
          {{/if}}
        </div>

        <BotonCompartir
          @diseno={{this.wizard.borrador}}
          @onCompartido={{this.alGuardarEnHistorial}}
        />

        <div class="paso-navegacion secundario">
          <LinkTo
            @route="nuevo.datos"
            class="btn btn-fantasma"
            data-test-btn-corregir-datos
          >
            ✏️ Corregir datos
          </LinkTo>
          <LinkTo
            @route="nuevo.plantilla"
            class="btn btn-fantasma"
            data-test-btn-cambiar-plantilla
          >
            🎨 Cambiar plantilla
          </LinkTo>
        </div>
      </div>
    </div>
  </template>
}
