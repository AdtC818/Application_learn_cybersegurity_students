import express, { Express } from 'express';
import cors from 'cors';
import { Contenedor } from '../../config/contenedor';
import { AnalisisController } from './controllers/AnalisisController';
import { crearRutasAnalisis } from './routes/analisis.routes';

/** Builds the Express app from a container. It is a plain function, so a test can pass a fake container. */
export function crearServidor(contenedor: Contenedor): Express {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  const analisisController = new AnalisisController(
    contenedor.casoUsoAnalizarCodigo,
    contenedor.casoUsoConsultarHistorial,
  );

  app.get('/api/salud', (_req, res) => res.json({ estado: 'ok' }));
  app.use('/api', crearRutasAnalisis(analisisController));

  return app;
}
