import Component from '@glimmer/component';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';

const AVISO_SIN_HISTORIAL =
  ' No se pudo actualizar el historial (almacenamiento lleno o bloqueado).';

export default class BotonCompartirComponent extends Component {
  @service share;
  @service historial;

  @tracked procesando = false;
  @tracked mensajeAviso = null;

  /**
   * Guarda el diseño en el historial y avisa a quien lo usa.
   */
  async #registrarEnHistorial(resultado) {
    const guardado = await this.historial.registrar(this.args.diseno);
    if (guardado && typeof this.args.onCompartido === 'function') {
      this.args.onCompartido(guardado, resultado);
    }
    return guardado;
  }

  ejecutarCompartir = async () => {
    if (this.procesando || !this.args.diseno) return;
    this.procesando = true;
    this.mensajeAviso = null;

    try {
      const resultado = await this.share.compartir(this.args.diseno);

      if (!resultado.cancelado) {
        const guardado = await this.#registrarEnHistorial(resultado);
        const base =
          resultado.metodo === 'download'
            ? '¡La imagen se descargó en tu dispositivo!'
            : '¡Diseño compartido!';
        this.mensajeAviso = guardado
          ? `${base} Quedó guardado en tu historial.`
          : `${base}${AVISO_SIN_HISTORIAL}`;
      }
    } catch {
      this.mensajeAviso = 'Ocurrió un problema al generar la imagen.';
    } finally {
      this.procesando = false;
    }
  };

  ejecutarDescargaDirecta = async () => {
    if (this.procesando || !this.args.diseno) return;
    this.procesando = true;
    this.mensajeAviso = null;

    try {
      const resultado = await this.share.descargar(this.args.diseno);
      const guardado = await this.#registrarEnHistorial(resultado);
      this.mensajeAviso = guardado
        ? '¡Imagen PNG descargada! Quedó guardada en tu historial.'
        : `¡Imagen PNG descargada!${AVISO_SIN_HISTORIAL}`;
    } catch {
      this.mensajeAviso = 'No se pudo descargar la imagen.';
    } finally {
      this.procesando = false;
    }
  };

  <template>
    <div class="boton-compartir-bloque" data-test-bloque-compartir>
      <div class="boton-compartir-acciones">
        <button
          type="button"
          class="btn btn-primario btn-grande btn-compartir"
          disabled={{this.procesando}}
          data-test-boton-compartir
          {{on "click" this.ejecutarCompartir}}
        >
          <span aria-hidden="true">📲</span>
          <span>
            {{if
              this.procesando
              "Generando imagen..."
              "Compartir o descargar imagen"
            }}
          </span>
        </button>

        <button
          type="button"
          class="btn btn-secundario btn-descargar"
          disabled={{this.procesando}}
          data-test-boton-descargar
          {{on "click" this.ejecutarDescargaDirecta}}
        >
          <span aria-hidden="true">⬇️</span>
          <span>Guardar PNG en el dispositivo</span>
        </button>
      </div>

      {{#if this.mensajeAviso}}
        <p class="aviso-compartido" role="status" data-test-aviso-compartido>
          {{this.mensajeAviso}}
        </p>
      {{/if}}
    </div>
  </template>
}
