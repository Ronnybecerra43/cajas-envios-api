export type TamanoCaja = "S" | "M" | "L" | "XL";
export type Ciudad = "SCZ" | "LPZ" | "CBB";
export type EstadoCaja = "almacenada" | "en_camino" | "entregada";

export interface Caja {
  id: string;
  ciudad: Ciudad;
  almacenId: string;
  tamano: TamanoCaja;
  alquilerMensualBs: number;
  estado: EstadoCaja;
}

export const CIUDADES_VALIDAS: Ciudad[] = ["SCZ", "LPZ", "CBB"];
export const TAMANOS_VALIDOS: TamanoCaja[] = ["S", "M", "L", "XL"];
export const ESTADOS_VALIDOS: EstadoCaja[] = ["almacenada", "en_camino", "entregada"];

export function esCiudadValida(valor: unknown): valor is Ciudad {
  return typeof valor === "string" && CIUDADES_VALIDAS.includes(valor as Ciudad);
}

export function esTamanoValido(valor: unknown): valor is TamanoCaja {
  return typeof valor === "string" && TAMANOS_VALIDOS.includes(valor as TamanoCaja);
}

export function esEstadoValido(valor: unknown): valor is EstadoCaja {
  return typeof valor === "string" && ESTADOS_VALIDOS.includes(valor as EstadoCaja);
}