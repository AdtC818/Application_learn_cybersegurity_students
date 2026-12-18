import { Analisis } from '../entities/Analisis';

/** Repository port for the analysis history. Prisma implements it; tests use an in-memory fake. */
export interface RepositorioAnalisis {
  guardar(analisis: Analisis): Promise<Analisis>;
  buscarPorId(id: string): Promise<Analisis | null>;
  listarRecientes(limite?: number): Promise<Analisis[]>;
}
