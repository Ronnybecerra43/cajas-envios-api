import express, { Request, Response } from "express";
import cajasRouter from "./routes/cajas";
import { cotizarEnvio } from "./tarifas";
import { CIUDADES_VALIDAS, esCiudadValida, esTamanoValido } from "./types";

const app = express();
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.json({
    ok: true,
    servicio: "cajas-envios-api",
    ciudades: CIUDADES_VALIDAS,
    panel: "/panel",
  });
});

app.get("/panel", (_req: Request, res: Response) => {
  res.type("html").send(`<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Cajas y Envíos — Bolivia</title>
    <style>
      body { font-family: Arial, sans-serif; max-width: 780px; margin: 36px auto; padding: 0 16px; background: #f7f7f8; color: #18181b; }
      h1 { margin-bottom: 8px; }
      .row { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0; }
      button { padding: 9px 14px; border: 1px solid #27272a; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; }
      button:hover { background: #e4e4e7; }
      pre { background: #111; color: #4ade80; padding: 16px; border-radius: 8px; overflow: auto; min-height: 180px; }
    </style>
  </head>
  <body>
    <h1>Panel Local — Cajas y Envíos</h1>
    <p>Almacenes multi-ciudad: Santa Cruz (SCZ), La Paz (LPZ) y Cochabamba (CBB).</p>
    <div class="row">
      <button onclick="cargar('/cajas')">Ver todas las cajas</button>
      <button onclick="cargar('/cajas?ciudad=SCZ')">Santa Cruz (SCZ)</button>
      <button onclick="cargar('/cajas?ciudad=LPZ')">La Paz (LPZ)</button>
      <button onclick="cargar('/cajas?ciudad=CBB')">Cochabamba (CBB)</button>
      <button onclick="cotizar()">Cotizar envío SCZ (M, 8 km)</button>
      <button onclick="marcarEnCamino()">CAJA-001 → en_camino</button>
    </div>
    <pre id="salida">Listo. Haz clic en un botón para consultar la API.</pre>
    <script>
      const salida = document.getElementById("salida");
      async function cargar(url) {
        const res = await fetch(url);
        salida.textContent = JSON.stringify(await res.json(), null, 2);
      }
      async function cotizar() {
        const res = await fetch("/cotizar-envio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ciudad: "SCZ", tamano: "M", distanciaKm: 8 })
        });
        salida.textContent = JSON.stringify(await res.json(), null, 2);
      }
      async function marcarEnCamino() {
        const res = await fetch("/cajas/CAJA-001/estado", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: "en_camino" })
        });
        salida.textContent = JSON.stringify(await res.json(), null, 2);
      }
    </script>
  </body>
</html>`);
});

app.use("/cajas", cajasRouter);

app.post("/cotizar-envio", (req: Request, res: Response) => {
  const { ciudad, tamano, distanciaKm } = req.body as {
    ciudad?: unknown;
    tamano?: unknown;
    distanciaKm?: unknown;
  };

  if (
    !esCiudadValida(ciudad) ||
    !esTamanoValido(tamano) ||
    typeof distanciaKm !== "number" ||
    Number.isNaN(distanciaKm) ||
    distanciaKm < 0
  ) {
    res.status(400).json({
      error: "Envía ciudad (SCZ|LPZ|CBB), tamano (S|M|L|XL) y distanciaKm (>= 0).",
    });
    return;
  }

  res.json(cotizarEnvio(ciudad, tamano, distanciaKm));
});

const PORT = 3000;
const HOST = "0.0.0.0";

app.listen(PORT, HOST, () => {
  console.log(`API de cajas y envíos corriendo en http://127.0.0.1:${PORT}/panel`);
});