import Service from '@ember/service';
import { obtenerPlantilla } from 'difunde-cdlm/data/plantillas';
import { ajustarLineas } from 'difunde-cdlm/disenos/utilidades';
import { dibujarConferencia } from 'difunde-cdlm/disenos/conferencia';
import { dibujarMegafono } from 'difunde-cdlm/disenos/megafono';
import { dibujarCelebracion } from 'difunde-cdlm/disenos/celebracion';

const ETIQUETAS_TIPO = {
  evento: 'EVENTO',
  aviso: 'AVISO IMPORTANTE',
  invitacion: 'INVITACIÓN ESPECIAL',
};

const DIAS_SEMANA = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const DISPOSICIONES = {
  conferencia: dibujarConferencia,
  megafono: dibujarMegafono,
  celebracion: dibujarCelebracion,
};

// Fuentes empaquetadas que deben estar listas antes de dibujar en el canvas
const FUENTES = [
  '400 48px Poppins',
  'italic 600 48px Poppins',
  '500 48px Poppins',
  '600 48px Poppins',
  '700 48px Poppins',
  '800 48px Poppins',
  '400 48px Pacifico',
  '700 48px "Dancing Script"',
  '700 48px Caveat',
];

// Escalas tipográficas que se prueban, de mayor a menor, hasta que el
// contenido cabe completo en el diseño.
const ESCALAS_TEXTO = [1, 0.92, 0.84, 0.76, 0.68];

function partesFecha(fechaIso) {
  if (!fechaIso || !/^\d{4}-\d{2}-\d{2}$/.test(fechaIso)) return null;
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  if (Number.isNaN(fecha.getTime())) return null;
  return {
    diaSemana: DIAS_SEMANA[fecha.getUTCDay()],
    dia: fecha.getUTCDate(),
    mes: MESES[fecha.getUTCMonth()],
  };
}

export default class RendererService extends Service {
  #fuentesListas = null;

  /**
   * Formatea una fecha YYYY-MM-DD en español, p. ej. "Jueves 1 de octubre"
   */
  formatearFechaEspanol(fechaIso) {
    const partes = partesFecha(fechaIso);
    if (!partes) return fechaIso || 'Fecha por confirmar';
    return `${partes.diaSemana} ${partes.dia} de ${partes.mes}`;
  }

  /**
   * Parte un texto en renglones usando ctx.measureText() según el ancho máximo.
   */
  ajustarLineas(ctx, texto, anchoMaximo) {
    return ajustarLineas(ctx, texto, anchoMaximo);
  }

  /**
   * Paso 1: Esperar las fuentes con document.fonts.load()
   */
  cargarFuentes() {
    if (!this.#fuentesListas) {
      const fuentes = typeof document !== 'undefined' ? document.fonts : null;
      this.#fuentesListas =
        fuentes && fuentes.load
          ? Promise.all(FUENTES.map((f) => fuentes.load(f))).catch(() => {
              // Continuar con fuentes del sistema si falla la carga
            })
          : Promise.resolve();
    }
    return this.#fuentesListas;
  }

  /**
   * Prepara los textos que usan todas las disposiciones.
   */
  prepararDatos(diseno) {
    const partes = partesFecha(diseno?.fecha);
    const fechaLarga = this.formatearFechaEspanol(diseno?.fecha);
    return {
      tipo: diseno?.tipo,
      etiqueta: ETIQUETAS_TIPO[diseno?.tipo] || 'COMUNICADO CDLM',
      titulo: (diseno?.titulo || 'Título del anuncio').trim(),
      fechaLarga,
      fechaCorta: partes
        ? `${partes.dia} DE ${partes.mes.toUpperCase()}`
        : fechaLarga.toUpperCase(),
      dia: partes?.dia ?? null,
      mes: partes?.mes ?? '',
      hora: (diseno?.hora || '').trim(),
      lugar: (diseno?.lugar || 'Lugar por confirmar').trim(),
      descripcion: (diseno?.descripcion || '').trim(),
      colectivo: 'Colectivo Casa de la Mujer',
      marca: 'Difunde CDLM',
    };
  }

  /**
   * Dibuja el diseño completo en el canvas proporcionado (1080 x 1350).
   */
  async dibujarEnCanvas(canvas, diseno) {
    const plantilla = obtenerPlantilla(diseno?.plantillaId);
    await this.cargarFuentes();

    const { ancho, alto } = plantilla.dimensiones;
    canvas.width = ancho;
    canvas.height = alto;

    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    const dibujar = DISPOSICIONES[plantilla.disposicion] || dibujarConferencia;
    const datos = this.prepararDatos(diseno);

    // Se dibuja con la tipografía más grande posible; si el contenido no
    // cabe, se vuelve a dibujar con una escala menor.
    for (let i = 0; i < ESCALAS_TEXTO.length; i++) {
      ctx.save();
      ctx.clearRect(0, 0, ancho, alto);
      const cabe = dibujar(ctx, plantilla, datos, ESCALAS_TEXTO[i]);
      ctx.restore();
      if (cabe) break;
    }

    return canvas;
  }

  /**
   * 9. Exportar con canvas.toBlob('image/png')
   */
  async renderizarBlob(diseno) {
    const canvas = document.createElement('canvas');
    await this.dibujarEnCanvas(canvas, diseno);

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('No fue posible exportar la imagen PNG.'));
        }
      }, 'image/png');
    });
  }

  /**
   * Genera una miniatura JPEG reducida de 240 px de ancho para localStorage (Diagrama 5).
   */
  async generarMiniatura(diseno, anchoMiniatura = 240) {
    const canvasOriginal = document.createElement('canvas');
    await this.dibujarEnCanvas(canvasOriginal, diseno);

    const proporcion = canvasOriginal.height / canvasOriginal.width;
    const altoMiniatura = Math.round(anchoMiniatura * proporcion);

    const canvasMini = document.createElement('canvas');
    canvasMini.width = anchoMiniatura;
    canvasMini.height = altoMiniatura;

    const ctxMini = canvasMini.getContext('2d');
    if (ctxMini) {
      ctxMini.imageSmoothingQuality = 'high';
      ctxMini.drawImage(canvasOriginal, 0, 0, anchoMiniatura, altoMiniatura);
    }
    return canvasMini.toDataURL('image/jpeg', 0.8);
  }
}
