import type { File as BabelFile } from '@babel/types';
import { Hallazgo, TipoVulnerabilidad } from '../entities/Hallazgo';

/** Strategy port: every detector implements it, so the use case runs them all the same way. */
export interface DetectorVulnerabilidad {
  /** Stable identifier, matches one value of TipoVulnerabilidad. */
  readonly tipo: TipoVulnerabilidad;

  /** Short, human-readable name shown in the UI (e.g. "Inyección SQL"). */
  readonly nombre: string;

  /** Returns the findings. The source text is passed so each finding can quote the exact line. */
  detectar(ast: BabelFile, codigoFuente: string): Hallazgo[];
}
