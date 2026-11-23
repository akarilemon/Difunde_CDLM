import Service from '@ember/service';
import { obtenerPlantilla } from 'difunde-cdlm/data/plantillas';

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

// Espacio reservado debajo de la tarjeta para el pie del colectivo.
const ALTO_PIE = 70;

// Escalas tipográficas que se prueban, de mayor a menor, hasta que el
// contenido cabe completo dentro de la tarjeta central.
const ESCALAS_TEXTO = [1, 0.94, 0.88, 0.82, 0.76];

export default class RendererService extends Service {
  /**
   * Formatea una fecha YYYY-MM-DD en español, p. ej. "Jueves 1 de octubre"
   */
  formatearFechaEspanol(fechaIso) {
    if (!fechaIso || !/^\d{4}-\d{2}-\d{2}$/.test(fechaIso)) {
      return fechaIso || 'Fecha por confirmar';
    }
    const [anio, mes, dia] = fechaIso.split('-').map(Number);
    const fecha = new Date(Date.UTC(anio, mes - 1, dia));
    if (Number.isNaN(fecha.getTime())) {
      return fechaIso;
    }
    const diaSemana = DIAS_SEMANA[fecha.getUTCDay()];
    const nombreMes = MESES[fecha.getUTCMonth()];
    return `${diaSemana} ${dia} de ${nombreMes}`;
  }

  /**
   * Parte un texto en renglones usando ctx.measureText() según el ancho máximo.
   */
  ajustarLineas(ctx, texto, anchoMaximo) {
    const limpio = (texto || '').trim();
    if (!limpio) return [];

    const palabras = limpio.split(/\s+/);
    const lineas = [];
    let lineaActual = palabras[0];

    for (let i = 1; i < palabras.length; i++) {
      const palabra = palabras[i];
      const prueba = `${lineaActual} ${palabra}`;
      const metricas = ctx.measureText(prueba);
      if (metricas.width <= anchoMaximo) {
        lineaActual = prueba;
      } else {
        lineas.push(lineaActual);
        lineaActual = palabra;
      }
    }
    lineas.push(lineaActual);
    return lineas;
  }

  /**
   * Paso 1: Esperar las fuentes con document.fonts.load()
   */
  async cargarFuentes(plantilla) {
    if (
      typeof document !== 'undefined' &&
      document.fonts &&
      document.fonts.load
    ) {
      try {
        await Promise.all([
          document.fonts.load(`800 96px ${plantilla.tipografias.titulo}`),
          document.fonts.load(`700 42px ${plantilla.tipografias.cuerpo}`),
          document.fonts.load(`500 38px ${plantilla.tipografias.cuerpo}`),
        ]);
      } catch {
        // Continuar con fuentes del sistema si falla la carga
      }
    }
  }

  /**
   * Dibuja el diseño completo en el canvas proporcionado (1080 x 1350).
   */
  async dibujarEnCanvas(canvas, diseno) {
    const plantilla = obtenerPlantilla(diseno?.plantillaId);
    await this.cargarFuentes(plantilla);

    const { ancho, alto } = plantilla.dimensiones;
    canvas.width = ancho;
    canvas.height = alto;

    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    // Se dibuja con la tipografía más grande posible; si el contenido no
    // cabe en la tarjeta, se vuelve a dibujar con una escala menor.
    for (let i = 0; i < ESCALAS_TEXTO.length; i++) {
      const esUltimoIntento = i === ESCALAS_TEXTO.length - 1;
      ctx.clearRect(0, 0, ancho, alto);
      const cabe = this.#dibujarComposicion(
        ctx,
        plantilla,
        diseno,
        ESCALAS_TEXTO[i],
      );
      if (cabe || esUltimoIntento) break;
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

  /**
   * Dibuja todas las capas en el mismo orden y posición que el diseño
   * original. Devuelve true si todo el texto cupo dentro de la tarjeta.
   */
  #dibujarComposicion(ctx, plantilla, diseno, escala) {
    const { ancho, alto, margen } = plantilla.dimensiones;
    const s = (valor) => Math.round(valor * escala);

    // 3. Fondo (degradado), elementos decorativos y tarjeta central
    this.#dibujarFondo(ctx, plantilla, ancho, alto);
    this.#dibujarPatronDecorativo(ctx, plantilla, ancho, alto);
    const tarjeta = this.#dibujarTarjetaCentral(
      ctx,
      plantilla,
      ancho,
      alto,
      margen,
    );

    const xContenido = margen + 70;
    const anchoMaximo = ancho - (margen + 70) * 2;
    const yLimite = tarjeta.y + tarjeta.h - 18 - 24;
    let cursorY = margen + 125;

    // 4. Etiqueta del tipo de pieza (Evento, Aviso o Invitación)
    const textoEtiqueta = ETIQUETAS_TIPO[diseno?.tipo] || 'COMUNICADO CDLM';
    cursorY = this.#dibujarEtiqueta(
      ctx,
      plantilla,
      textoEtiqueta,
      ancho / 2,
      cursorY,
      escala,
    );

    cursorY += s(44);

    // 5. Título con ajuste automático de línea y reducción de fuente por pasos
    const tituloTexto = (diseno?.titulo || 'Título del anuncio').trim();
    cursorY = this.#dibujarTituloAjustado(
      ctx,
      plantilla,
      tituloTexto,
      ancho / 2,
      cursorY,
      anchoMaximo,
      300,
      escala,
    );

    // Línea divisoria decorativa
    cursorY += s(30);
    this.#dibujarDivisor(ctx, plantilla, ancho / 2, cursorY, 280);
    cursorY += s(50);

    // 6. Fecha (formateada en español), hora y lugar con sus íconos
    cursorY = this.#dibujarDatosEvento(
      ctx,
      plantilla,
      diseno,
      xContenido,
      cursorY,
      anchoMaximo,
      escala,
    );

    let cabe = cursorY <= yLimite;

    // 7. Descripción con el mismo ajuste de línea y un límite de renglones
    if (diseno?.descripcion && diseno.descripcion.trim()) {
      cursorY += s(30);
      const { recortadaPorEspacio } = this.#dibujarDescripcion(
        ctx,
        plantilla,
        diseno.descripcion.trim(),
        ancho / 2,
        cursorY,
        anchoMaximo,
        4,
        yLimite,
        escala,
      );
      cabe = cabe && !recortadaPorEspacio;
    }

    // 8. Pie con el nombre del colectivo
    this.#dibujarPieColectivo(ctx, plantilla, ancho, alto, margen);

    return cabe;
  }

  #dibujarFondo(ctx, plantilla, ancho, alto) {
    ctx.save();
    const gradiente = ctx.createLinearGradient(0, 0, ancho, alto);
    gradiente.addColorStop(0, plantilla.colores.fondoInicio);
    gradiente.addColorStop(0.5, plantilla.colores.fondoMedio);
    gradiente.addColorStop(1, plantilla.colores.fondoFin);

    ctx.fillStyle = gradiente;
    ctx.fillRect(0, 0, ancho, alto);

    // Iluminación suave desde la esquina superior para dar profundidad
    const luz = ctx.createRadialGradient(
      ancho * 0.22,
      alto * 0.12,
      0,
      ancho * 0.22,
      alto * 0.12,
      ancho * 0.95,
    );
    luz.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    luz.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = luz;
    ctx.fillRect(0, 0, ancho, alto);

    // Viñeta ligera en los bordes para que la tarjeta resalte
    const vineta = ctx.createRadialGradient(
      ancho / 2,
      alto / 2,
      alto * 0.35,
      ancho / 2,
      alto / 2,
      alto * 0.85,
    );
    vineta.addColorStop(0, 'rgba(10, 0, 25, 0)');
    vineta.addColorStop(1, 'rgba(10, 0, 25, 0.32)');
    ctx.fillStyle = vineta;
    ctx.fillRect(0, 0, ancho, alto);
    ctx.restore();
  }

  #dibujarPatronDecorativo(ctx, plantilla, ancho, alto) {
    ctx.save();
    ctx.fillStyle = plantilla.colores.patronColor;
    ctx.strokeStyle = plantilla.colores.patronColor;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';

    if (plantilla.patron === 'flores') {
      const posiciones = [
        [120, 120, 90],
        [960, 140, 85],
        [110, 1220, 95],
        [950, 1210, 90],
        [540, 70, 55],
      ];
      for (const [cx, cy, radio] of posiciones) {
        for (let i = 0; i < 6; i++) {
          const angulo = (i * Math.PI) / 3;
          const px = cx + Math.cos(angulo) * (radio * 0.55);
          const py = cy + Math.sin(angulo) * (radio * 0.55);
          ctx.beginPath();
          ctx.arc(px, py, radio * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (plantilla.patron === 'arcos') {
      for (let r = 80; r <= 320; r += 60) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI / 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(ancho, 0, r, Math.PI / 2, Math.PI);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, alto, r, -Math.PI / 2, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(ancho, alto, r, Math.PI, (3 * Math.PI) / 2);
        ctx.stroke();
      }
    } else {
      // Patrón 'hojas'
      const esquinas = [
        [90, 90],
        [ancho - 90, 90],
        [90, alto - 90],
        [ancho - 90, alto - 90],
      ];
      for (const [cx, cy] of esquinas) {
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.ellipse(cx, cy, 95, 34, (i * Math.PI) / 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  #dibujarTarjetaCentral(ctx, plantilla, ancho, alto, margen) {
    ctx.save();
    const x = margen;
    const y = margen;
    const w = ancho - margen * 2;
    const h = alto - margen * 2 - ALTO_PIE;
    const radio = 40;

    // Sombra más profunda y limpia para separar la tarjeta del fondo
    ctx.fillStyle = plantilla.colores.tarjetaFondo;
    ctx.shadowColor = 'rgba(20, 5, 45, 0.45)';
    ctx.shadowBlur = 48;
    ctx.shadowOffsetY = 18;
    this.#rectanguloRedondeado(ctx, x, y, w, h, radio);
    ctx.fill();

    // Segunda capa sin transparencia para un fondo de lectura más nítido
    ctx.shadowColor = 'transparent';
    ctx.fill();

    // Brillo perimetral fino
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2;
    this.#rectanguloRedondeado(ctx, x + 1, y + 1, w - 2, h - 2, radio - 1);
    ctx.stroke();

    // Borde interior sutil
    ctx.strokeStyle = plantilla.colores.divisor;
    ctx.lineWidth = 3;
    this.#rectanguloRedondeado(ctx, x + 18, y + 18, w - 36, h - 36, radio - 12);
    ctx.stroke();
    ctx.restore();

    return { x, y, w, h };
  }

  #dibujarEtiqueta(ctx, plantilla, texto, centroX, y, escala) {
    ctx.save();
    const tamano = Math.round(36 * escala);
    ctx.font = `800 ${tamano}px ${plantilla.tipografias.etiqueta}`;
    ctx.letterSpacing = `${Math.round(4 * escala)}px`;
    const anchoTexto = ctx.measureText(texto).width;
    const padX = Math.round(46 * escala);
    const altoEtiqueta = Math.round(74 * escala);
    const anchoEtiqueta = anchoTexto + padX * 2;
    const x = centroX - anchoEtiqueta / 2;
    const radio = altoEtiqueta / 2;

    // Resplandor suave del color de acento
    ctx.fillStyle = plantilla.colores.etiquetaFondo;
    ctx.shadowColor = this.#conAlfa(plantilla.colores.acento, 0.35);
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 4;
    this.#rectanguloRedondeado(ctx, x, y, anchoEtiqueta, altoEtiqueta, radio);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = plantilla.colores.acento;
    ctx.lineWidth = 3;
    this.#rectanguloRedondeado(ctx, x, y, anchoEtiqueta, altoEtiqueta, radio);
    ctx.stroke();

    ctx.fillStyle = plantilla.colores.etiquetaTexto;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texto, centroX, y + altoEtiqueta / 2 + 2);
    ctx.letterSpacing = '0px';
    ctx.restore();

    return y + altoEtiqueta;
  }

  #dibujarTituloAjustado(
    ctx,
    plantilla,
    titulo,
    centroX,
    yInicial,
    anchoMaximo,
    altoMaximo,
    escala,
  ) {
    ctx.save();
    let tamanoFuente = Math.round(96 * escala);
    const tamanoMinimo = Math.round(52 * escala);
    let lineas = [];
    let interlineado = Math.round(tamanoFuente * 1.12);

    while (tamanoFuente >= tamanoMinimo) {
      ctx.font = `800 ${tamanoFuente}px ${plantilla.tipografias.titulo}`;
      interlineado = Math.round(tamanoFuente * 1.12);
      lineas = this.ajustarLineas(ctx, titulo, anchoMaximo);
      const altoTotal = lineas.length * interlineado;
      if (altoTotal <= altoMaximo) {
        break;
      }
      tamanoFuente -= 4;
    }

    // Degradado vertical dentro de la misma paleta (primario → secundario)
    const altoBloque = Math.max(interlineado, lineas.length * interlineado);
    const relleno = ctx.createLinearGradient(
      0,
      yInicial,
      0,
      yInicial + altoBloque,
    );
    relleno.addColorStop(0, plantilla.colores.textoPrimario);
    relleno.addColorStop(0.6, plantilla.colores.textoPrimario);
    relleno.addColorStop(1, plantilla.colores.textoSecundario);

    ctx.fillStyle = relleno;
    ctx.shadowColor = this.#conAlfa(plantilla.colores.acento, 0.25);
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    let y = yInicial;
    for (const linea of lineas) {
      ctx.fillText(linea, centroX, y);
      y += interlineado;
    }
    ctx.restore();
    return y;
  }

  #dibujarDivisor(ctx, plantilla, centroX, y, ancho) {
    ctx.save();
    const inicio = centroX - ancho / 2;
    const fin = centroX + ancho / 2;

    // Línea que se desvanece hacia los extremos
    const trazo = ctx.createLinearGradient(inicio, y, fin, y);
    trazo.addColorStop(0, this.#conAlfa(plantilla.colores.acento, 0));
    trazo.addColorStop(0.2, plantilla.colores.acento);
    trazo.addColorStop(0.8, plantilla.colores.acento);
    trazo.addColorStop(1, this.#conAlfa(plantilla.colores.acento, 0));

    ctx.strokeStyle = trazo;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(inicio, y);
    ctx.lineTo(fin, y);
    ctx.stroke();

    // Punto central con brillo
    ctx.fillStyle = plantilla.colores.acento;
    ctx.shadowColor = this.#conAlfa(plantilla.colores.acento, 0.6);
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(centroX, y, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = plantilla.colores.etiquetaFondo;
    ctx.beginPath();
    ctx.arc(centroX, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  #dibujarDatosEvento(
    ctx,
    plantilla,
    diseno,
    x,
    yInicial,
    anchoMaximo,
    escala,
  ) {
    ctx.save();
    let y = yInicial;

    const tamanoTexto = Math.round(42 * escala);
    const interlineado = Math.round(tamanoTexto * 1.22);
    const tamanoIcono = Math.round(48 * escala);
    const padVertical = Math.round(30 * escala);
    const altoMinimo = Math.round(96 * escala);
    const separacion = Math.round(14 * escala);
    const xIcono = x + Math.round(34 * escala);
    const xTexto = x + Math.round(106 * escala);
    const anchoTexto = anchoMaximo - (xTexto - x) - Math.round(24 * escala);
    const radio = Math.round(22 * escala);

    const fechaFormateada = this.formatearFechaEspanol(diseno?.fecha);
    const filas = [{ icono: '📅', etiqueta: 'Fecha', valor: fechaFormateada }];

    if (diseno?.hora && diseno.hora.trim()) {
      filas.push({
        icono: '🕒',
        etiqueta: 'Hora',
        valor: `${diseno.hora.trim()} h`,
      });
    }

    filas.push({
      icono: '📍',
      etiqueta: 'Lugar',
      valor: (diseno?.lugar || 'Lugar por confirmar').trim(),
    });

    for (const fila of filas) {
      ctx.font = `700 ${tamanoTexto}px ${plantilla.tipografias.cuerpo}`;
      const lineasValor = this.ajustarLineas(ctx, fila.valor, anchoTexto).slice(
        0,
        2,
      );
      const altoCaja = Math.max(
        altoMinimo,
        (lineasValor.length - 1) * interlineado + tamanoTexto + padVertical * 2,
      );

      // Caja con sombra ligera
      ctx.save();
      ctx.fillStyle = plantilla.colores.etiquetaFondo;
      ctx.shadowColor = this.#conAlfa(plantilla.colores.textoPrimario, 0.12);
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 5;
      this.#rectanguloRedondeado(ctx, x, y, anchoMaximo, altoCaja, radio);
      ctx.fill();
      ctx.restore();

      // Borde fino y barra de acento a la izquierda
      ctx.save();
      ctx.strokeStyle = plantilla.colores.divisor;
      ctx.lineWidth = 2;
      this.#rectanguloRedondeado(ctx, x, y, anchoMaximo, altoCaja, radio);
      ctx.stroke();
      ctx.clip();
      ctx.fillStyle = plantilla.colores.acento;
      ctx.fillRect(x, y, Math.round(9 * escala), altoCaja);
      ctx.restore();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `${tamanoIcono}px ${plantilla.tipografias.cuerpo}`;
      ctx.fillText(fila.icono, xIcono, y + altoCaja / 2);

      ctx.fillStyle = plantilla.colores.textoPrimario;
      ctx.font = `700 ${tamanoTexto}px ${plantilla.tipografias.cuerpo}`;

      let yTexto =
        y + altoCaja / 2 - ((lineasValor.length - 1) * interlineado) / 2;
      for (const linea of lineasValor) {
        ctx.fillText(linea, xTexto, yTexto);
        yTexto += interlineado;
      }

      y += altoCaja + separacion;
    }

    ctx.restore();
    return y;
  }

  #dibujarDescripcion(
    ctx,
    plantilla,
    descripcion,
    centroX,
    yInicial,
    anchoMaximo,
    maxRenglones,
    yLimite,
    escala,
  ) {
    ctx.save();
    const tamano = Math.round(38 * escala);
    const interlineado = Math.round(tamano * 1.3);
    ctx.font = `500 ${tamano}px ${plantilla.tipografias.cuerpo}`;
    ctx.fillStyle = plantilla.colores.textoSecundario;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const renglonesDisponibles = Math.max(
      1,
      Math.floor((yLimite - yInicial - tamano) / interlineado) + 1,
    );
    const tope = Math.min(maxRenglones, renglonesDisponibles);

    let lineas = this.ajustarLineas(ctx, descripcion, anchoMaximo - 20);
    const recortadaPorEspacio =
      Math.min(lineas.length, maxRenglones) > renglonesDisponibles;

    if (lineas.length > tope) {
      lineas = lineas.slice(0, tope);
      lineas[tope - 1] = `${lineas[tope - 1].replace(/[.,;:\s]+$/, '')}…`;
    }

    let y = yInicial;
    for (const linea of lineas) {
      ctx.fillText(linea, centroX, y);
      y += interlineado;
    }
    ctx.restore();
    return { y, recortadaPorEspacio };
  }

  #dibujarPieColectivo(ctx, plantilla, ancho, alto, margen) {
    ctx.save();
    const yPie = alto - margen - 16;
    ctx.fillStyle = plantilla.colores.textoClaro;
    ctx.font = `800 36px ${plantilla.tipografias.etiqueta}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(10, 0, 25, 0.45)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;
    ctx.fillText(
      '💜 Colectivo Casa de la Mujer · Difunde CDLM',
      ancho / 2,
      yPie,
    );
    ctx.restore();
  }

  /**
   * Convierte un color hexadecimal #rrggbb a rgba() con la opacidad indicada.
   * Si el color no es hexadecimal, se devuelve sin cambios.
   */
  #conAlfa(color, alfa) {
    const coincidencia = /^#([0-9a-f]{6})$/i.exec(color || '');
    if (!coincidencia) return color;
    const valor = parseInt(coincidencia[1], 16);
    const r = (valor >> 16) & 255;
    const g = (valor >> 8) & 255;
    const b = valor & 255;
    return `rgba(${r}, ${g}, ${b}, ${alfa})`;
  }

  #rectanguloRedondeado(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
