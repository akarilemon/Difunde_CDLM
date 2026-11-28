import Service from '@ember/service';
import { tracked } from '@glimmer/tracking';

export const STORAGE_KEY = 'difunde:historial';

// Cada entrada guarda los datos del diseño (unos cientos de bytes) más una
// miniatura JPEG de 240 px (~10-20 KB), así que 50 entradas caben de sobra en
// el límite de ~5 MB de localStorage. El flyer completo se vuelve a dibujar
// en alta resolución a partir de esos datos al abrirlo.
export const MAX_HISTORIAL = 50;

function esErrorDeCuota(error) {
  return Boolean(
    error &&
    (error.name === 'QuotaExceededError' ||
      error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      error.code === 22 ||
      error.code === 1014),
  );
}

export default class StorageService extends Service {
  @tracked version = 0;

  listar() {
    // Lectura de version para permitir reactividad en plantillas
    void this.version;
    try {
      const crudo = window.localStorage.getItem(STORAGE_KEY);
      if (!crudo) {
        return [];
      }
      const datos = JSON.parse(crudo);
      if (!Array.isArray(datos)) {
        window.localStorage.removeItem(STORAGE_KEY);
        return [];
      }
      return datos
        .filter((item) => item && typeof item.id === 'string')
        .sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));
    } catch {
      // Si el JSON está corrupto o localStorage está bloqueado, descartar y devolver []
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignorar si el almacenamiento está bloqueado
      }
      return [];
    }
  }

  /**
   * Guarda (o actualiza, si el id ya existe) un diseño en el historial.
   * Devuelve el diseño guardado o `null` si el navegador no permitió
   * escribirlo (almacenamiento lleno o bloqueado, p. ej. modo privado).
   */
  guardar(diseno) {
    if (!diseno) return null;

    const nuevoDiseno = {
      ...diseno,
      id: diseno.id || this.generarId(),
      creadoEn: diseno.creadoEn || Date.now(),
    };

    let lista = this.listar().filter((item) => item.id !== nuevoDiseno.id);
    lista.unshift(nuevoDiseno);
    lista = lista.slice(0, MAX_HISTORIAL);

    const escrita = this.#escribirConReintento(lista);
    this.version++;

    if (!escrita || !escrita.some((item) => item.id === nuevoDiseno.id)) {
      return null;
    }
    return nuevoDiseno;
  }

  obtener(id) {
    if (!id) return null;
    const lista = this.listar();
    return lista.find((item) => item.id === id) || null;
  }

  eliminar(id) {
    if (!id) return false;
    const lista = this.listar();
    const filtrada = lista.filter((item) => item.id !== id);
    const escrita = this.#escribirConReintento(filtrada);
    this.version++;
    return Boolean(escrita) && filtrada.length !== lista.length;
  }

  generarId() {
    if (
      typeof crypto !== 'undefined' &&
      typeof crypto.randomUUID === 'function'
    ) {
      return crypto.randomUUID();
    }
    return `cdlm-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  /**
   * Escribe la lista; si el almacenamiento está lleno elimina el diseño más
   * antiguo y reintenta. Devuelve la lista realmente escrita o `null`.
   */
  #escribirConReintento(lista) {
    const copia = [...lista];

    if (copia.length === 0) {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        return copia;
      } catch {
        return null;
      }
    }

    while (copia.length > 0) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(copia));
        return copia;
      } catch (error) {
        if (esErrorDeCuota(error) && copia.length > 1) {
          // Eliminar el más antiguo (el último) y reintentar
          copia.pop();
        } else {
          return null;
        }
      }
    }
    return null;
  }
}
