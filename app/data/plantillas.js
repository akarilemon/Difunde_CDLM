/**
 * Definición declarativa de las plantillas para Difunde CDLM.
 *
 * Hay seis plantillas agrupadas en tres disposiciones, cada una inspirada en
 * un flyer de referencia:
 *   - 'conferencia': tarjeta blanca, título manuscrito, grupo de mujeres y franja inferior.
 *   - 'megafono': manchas onduladas, fecha en arco, mujer con megáfono o pancarta.
 *   - 'celebracion': degradado intenso, flores grandes y símbolo femenino.
 */

const DIMENSIONES = { ancho: 1080, alto: 1350 };
const POPPINS = 'Poppins, system-ui, -apple-system, "Segoe UI", sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

export const PLANTILLAS = [
  {
    id: 'conferencia-coral',
    nombre: 'Conferencia Coral',
    descripcion:
      'Tarjeta blanca sobre rosa pastel, título manuscrito y tres mujeres abrazadas.',
    disposicion: 'conferencia',
    variante: { adorno: 'hojas', grupo: 'abrazo', confeti: 'puntos' },
    colores: {
      fondo: '#fbd9d3',
      tarjeta: '#fffdfb',
      banda: '#f7a798',
      bandaTexto: '#262a4d',
      titulo: '#262a4d',
      texto: '#454866',
      acento: '#ef7c66',
      confeti: '#f4a99a',
    },
    tipografias: {
      titulo: '"Dancing Script", cursive',
      tituloPeso: 700,
      tituloEscala: 1,
      tituloInterlineado: 1.1,
      cuerpo: POPPINS,
    },
    dimensiones: DIMENSIONES,
  },
  {
    id: 'encuentro-lila',
    nombre: 'Encuentro Lila',
    descripcion:
      'Versión lila con corazones, letra Pacifico y mujeres celebrando con los brazos arriba.',
    disposicion: 'conferencia',
    variante: {
      adorno: 'corazones',
      grupo: 'celebracion',
      confeti: 'destellos',
    },
    colores: {
      fondo: '#e6d9f7',
      tarjeta: '#fffdff',
      banda: '#bb9de8',
      bandaTexto: '#2a1650',
      titulo: '#2f1a5c',
      texto: '#4a3378',
      acento: '#a06ad8',
      confeti: '#c9b0ee',
    },
    tipografias: {
      titulo: 'Pacifico, cursive',
      tituloPeso: 400,
      tituloEscala: 0.8,
      tituloInterlineado: 1.32,
      cuerpo: POPPINS,
    },
    dimensiones: DIMENSIONES,
  },
  {
    id: 'tu-voz',
    nombre: 'Tu Voz Violeta',
    descripcion:
      'Manchas lavanda, fecha en arco, título manuscrito con mayúsculas y mujer con megáfono.',
    disposicion: 'megafono',
    variante: { espejo: false, objeto: 'megafono', peinado: 'rizado' },
    colores: {
      fondo: '#ffffff',
      mancha: '#dccdf3',
      manchaSuave: '#efe7fa',
      guion: '#6b3fa6',
      titulo: '#3b1a72',
      texto: '#4a2690',
      cajaFondo: '#ece8f1',
      cajaTexto: '#3b1a72',
      arco: '#3b1a72',
      cita: '#3b1a72',
      piel: '#c6b0ea',
      cabello: '#2b1259',
      ropa: '#5a2c9d',
      ropaTextura: '#6f41b3',
      objeto: '#3a1a75',
      objetoClaro: '#8b66cc',
    },
    tipografias: { guion: 'Pacifico, cursive', cuerpo: POPPINS },
    dimensiones: DIMENSIONES,
  },
  {
    id: 'pancarta-orquidea',
    nombre: 'Pancarta Orquídea',
    descripcion:
      'Composición en espejo en tonos orquídea con una mujer que sostiene su pancarta.',
    disposicion: 'megafono',
    variante: { espejo: true, objeto: 'cartel', peinado: 'coleta' },
    colores: {
      fondo: '#fff9fd',
      mancha: '#f3c8ea',
      manchaSuave: '#fbe6f6',
      guion: '#b1288a',
      titulo: '#4d0f40',
      texto: '#7a1a65',
      cajaFondo: '#f8e2f2',
      cajaTexto: '#4d0f40',
      arco: '#4d0f40',
      cita: '#4d0f40',
      piel: '#f0bfe0',
      cabello: '#4d0f40',
      ropa: '#a3247f',
      ropaTextura: '#b8408f',
      objeto: '#ffffff',
      objetoClaro: '#b1288a',
    },
    tipografias: { guion: 'Pacifico, cursive', cuerpo: POPPINS },
    dimensiones: DIMENSIONES,
  },
  {
    id: 'celebremos-magenta',
    nombre: 'Celebremos Magenta',
    descripcion:
      'Degradado magenta, flores rosas, símbolo femenino inclinado y letra manuscrita.',
    disposicion: 'celebracion',
    variante: { flor: 'puntiaguda', simbolo: 'inclinado' },
    colores: {
      fondoInicio: '#d95aae',
      fondoFin: '#ad2a82',
      flor: '#f9cdd3',
      florVena: '#f1aebb',
      florCentro: '#f1aebb',
      simbolo: 'rgba(255, 255, 255, 0.15)',
      simboloCruz: 'rgba(150, 18, 104, 0.55)',
      texto: '#ffffff',
      sombra: 'rgba(95, 0, 62, 0.55)',
    },
    tipografias: {
      entrada: 'Caveat, cursive',
      titulo: 'Caveat, cursive',
      tituloPeso: 700,
      tituloEscala: 1.1,
      tituloMayusculas: true,
      fecha: 'Caveat, cursive',
      fechaPeso: 700,
      lugar: SERIF,
      lugarPeso: 700,
      info: SERIF,
      infoPeso: 700,
    },
    dimensiones: DIMENSIONES,
  },
  {
    id: 'celebremos-violeta',
    nombre: 'Celebremos Violeta',
    descripcion:
      'Degradado violeta, flores lavanda redondas, símbolo recto y letras gruesas.',
    disposicion: 'celebracion',
    variante: { flor: 'redonda', simbolo: 'recto' },
    colores: {
      fondoInicio: '#7c3aed',
      fondoFin: '#4c1d95',
      flor: '#e6d5fc',
      florVena: '#cdb2f6',
      florCentro: '#b48af0',
      simbolo: 'rgba(255, 255, 255, 0.13)',
      simboloCruz: 'rgba(255, 255, 255, 0.13)',
      texto: '#ffffff',
      sombra: 'rgba(30, 5, 70, 0.6)',
    },
    tipografias: {
      entrada: 'Caveat, cursive',
      titulo: POPPINS,
      tituloPeso: 800,
      tituloEscala: 0.82,
      tituloMayusculas: true,
      fecha: POPPINS,
      fechaPeso: 800,
      lugar: POPPINS,
      lugarPeso: 800,
      info: POPPINS,
      infoPeso: 600,
    },
    dimensiones: DIMENSIONES,
  },
];

export const IDS_PLANTILLAS = PLANTILLAS.map((p) => p.id);

export const PLANTILLA_PREDETERMINADA = PLANTILLAS[0].id;

export const TIPOS_PIEZA = [
  {
    id: 'evento',
    nombre: 'Evento',
    descripcion:
      'Talleres, asambleas, círculos de lectura, ferias o reuniones del colectivo.',
    icono: '📅',
  },
  {
    id: 'aviso',
    nombre: 'Aviso',
    descripcion:
      'Comunicados importantes, cambios de horario, convocatorias o noticias.',
    icono: '📢',
  },
  {
    id: 'invitacion',
    nombre: 'Invitación',
    descripcion:
      'Invitaciones especiales a celebraciones, encuentros o actividades abiertas.',
    icono: '💜',
  },
];

export function obtenerPlantilla(id) {
  return PLANTILLAS.find((p) => p.id === id) || PLANTILLAS[0];
}
