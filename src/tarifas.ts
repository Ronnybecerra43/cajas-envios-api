import { Ciudad, TamanoCaja } from "./types";

export const TARIFA_BASE_POR_CIUDAD: Record<Ciudad, number> = {
  SCZ: 15,
  LPZ: 20,
  CBB: 18,
};

export const RECARGO_TAMANO: Record<TamanoCaja, number> = {
  S: 0,
  M: 8,
  L: 16,
  XL: 28,
};

export function cotizarEnvio(ciudad: Ciudad, tamano: TamanoCaja, distanciaKm: number) {
  const base = TARIFA_BASE_POR_CIUDAD[ciudad];
  const recargoTamano = RECARGO_TAMANO[tamano];
  const costoDistancia = Math.round(distanciaKm * 2.5);
  const totalBs = base + recargoTamano + costoDistancia;

  return {
    ciudad,
    tamano,
    distanciaKm,
    desglose: { base, recargoTamano, costoDistancia },
    totalBs,
  };
}