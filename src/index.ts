import express, { Request, Response } from "express";
import path from "path";
import cajasRouter from "./routes/cajas";
import { pool } from "./db";

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.static(path.join(process.cwd(), "public")));

app.get("/", (_req: Request, res: Response) => {
  res.json({
    ok: true,
    servicio: "cajas-envios-api",
    ciudades: ["SCZ", "LPZ", "CBB"],
    panel: "/panel",
  });
});

app.get("/panel", (_req: Request, res: Response) => {
  res.sendFile(path.join(process.cwd(), "public", "panel.html"));
});

app.use("/cajas", cajasRouter);

const server = app.listen(port, () => {
  console.log(`API de cajas y envios corriendo en http://127.0.0.1:${port}/panel`);
});

process.on("SIGTERM", async () => {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
});