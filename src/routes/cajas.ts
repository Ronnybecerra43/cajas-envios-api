import { Router, Request, Response } from "express";
import { pool } from "../db";
import {
  esCiudadValida,
  esEstadoValido,
  esTamanoValido,
} from "../types";

const router = Router();

interface CajaRow {
  id: string;
  ciudad: string;
  almacen_id: string;
  tamano: string;
  alquiler_mensual_bs: number;
  estado: string;
}

function mapRowToCaja(row: CajaRow) {
  return {
    id: row.id,
    ciudad: row.ciudad,
    almacenId: row.almacen_id,
    tamano: row.tamano,
    alquilerMensualBs: row.alquiler_mensual_bs,
    estado: row.estado,
  };
}

// GET /cajas (opcional ?ciudad=SCZ|LPZ|CBB)
router.get("/", async (req: Request, res: Response) => {
  const ciudadParam = req.query.ciudad;

  if (ciudadParam !== undefined && !esCiudadValida(ciudadParam)) {
    res.status(400).json({ error: "Ciudad inválida. Usa SCZ, LPZ o CBB." });
    return;
  }

  try {
    const result = ciudadParam
      ? await pool.query<CajaRow>(
          "SELECT id, ciudad, almacen_id, tamano, alquiler_mensual_bs, estado FROM cajas WHERE ciudad = $1 ORDER BY id",
          [ciudadParam]
        )
      : await pool.query<CajaRow>(
          "SELECT id, ciudad, almacen_id, tamano, alquiler_mensual_bs, estado FROM cajas ORDER BY id"
        );

    const cajas = result.rows.map(mapRowToCaja);
    const totalMensualBs = cajas.reduce(
      (acc, c) => acc + c.alquilerMensualBs,
      0
    );

    res.json({
      total: cajas.length,
      totalMensualBs,
      cajas,
    });
  } catch (err) {
    console.error("Error al consultar cajas:", err);
    res.status(500).json({ error: "Error interno al consultar cajas." });
  }
});

// POST /cajas
router.post("/", async (req: Request, res: Response) => {
  const { id, ciudad, almacenId, tamano, alquilerMensualBs } = req.body;

  if (
    !id ||
    !almacenId ||
    !esCiudadValida(ciudad) ||
    !esTamanoValido(tamano) ||
    typeof alquilerMensualBs !== "number" ||
    Number.isNaN(alquilerMensualBs) ||
    alquilerMensualBs <= 0
  ) {
    res.status(400).json({
      error:
        "Datos inválidos. Envía id, almacenId, ciudad (SCZ|LPZ|CBB), tamano (S|M|L|XL) y alquilerMensualBs (> 0).",
    });
    return;
  }

  try {
    const existente = await pool.query("SELECT 1 FROM cajas WHERE id = $1", [
      id,
    ]);

    if (existente.rowCount && existente.rowCount > 0) {
      res.status(409).json({ error: `Ya existe una caja con el id ${id}.` });
      return;
    }

    const insertResult = await pool.query<CajaRow>(
      `INSERT INTO cajas (id, ciudad, almacen_id, tamano, alquiler_mensual_bs, estado)
       VALUES ($1, $2, $3, $4, $5, 'almacenada')
       RETURNING id, ciudad, almacen_id, tamano, alquiler_mensual_bs, estado`,
      [id, ciudad, almacenId, tamano, Math.round(alquilerMensualBs)]
    );

    res.status(201).json(mapRowToCaja(insertResult.rows[0]));
  } catch (err) {
    console.error("Error al crear caja:", err);
    res.status(500).json({ error: "Error interno al crear la caja." });
  }
});

// PATCH /cajas/:id/estado
router.patch("/:id/estado", async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const { estado } = req.body;

  if (!esEstadoValido(estado)) {
    res.status(400).json({
      error: "Estado inválido. Usa almacenada, en_camino o entregada.",
    });
    return;
  }

  try {
    const updateResult = await pool.query<CajaRow>(
      `UPDATE cajas
       SET estado = $1, actualizado_en = NOW()
       WHERE id = $2
       RETURNING id, ciudad, almacen_id, tamano, alquiler_mensual_bs, estado`,
      [estado, id]
    );

    if (updateResult.rowCount === 0) {
      res.status(404).json({ error: `No se encontró la caja ${id}.` });
      return;
    }

    res.json(mapRowToCaja(updateResult.rows[0]));
  } catch (err) {
    console.error("Error al actualizar estado:", err);
    res.status(500).json({ error: "Error interno al actualizar el estado." });
  }
});

// DELETE /cajas/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const id = String(req.params.id);

  try {
    const result = await pool.query(
      "DELETE FROM cajas WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: `No se encontró la caja ${id}.` });
      return;
    }

    res.json({
      mensaje: `Caja ${id} eliminada correctamente.`,
      id: result.rows[0].id,
    });
  } catch (err) {
    console.error("Error al eliminar caja:", err);
    res.status(500).json({ error: "Error interno al eliminar la caja." });
  }
});

export default router;