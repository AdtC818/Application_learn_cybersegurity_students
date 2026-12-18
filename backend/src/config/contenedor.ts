import { prisma } from '../infrastructure/persistence/prisma/cliente';
import { PrismaRepositorioAnalisis } from '../infrastructure/persistence/prisma/PrismaRepositorioAnalisis';
import { BabelParserAdapter } from '../infrastructure/parsers/BabelParserAdapter';
import { RegistroDetectores } from '../application/servicios/RegistroDetectores';
import { AnalizarCodigo } from '../application/casos-uso/AnalizarCodigo';
import { ConsultarHistorialAnalisis } from '../application/casos-uso/ConsultarHistorialAnalisis';

/** Composition root: the only place where the Prisma and Babel adapters are wired into the use cases. */
export function construirContenedor() {
  const parserCodigo = new BabelParserAdapter();
  const detectores = RegistroDetectores.obtenerInstancia().obtenerTodos();
  const repositorioAnalisis = new PrismaRepositorioAnalisis(prisma);

  return {
    casoUsoAnalizarCodigo: new AnalizarCodigo(parserCodigo, detectores, repositorioAnalisis),
    casoUsoConsultarHistorial: new ConsultarHistorialAnalisis(repositorioAnalisis),
  };
}

export type Contenedor = ReturnType<typeof construirContenedor>;
