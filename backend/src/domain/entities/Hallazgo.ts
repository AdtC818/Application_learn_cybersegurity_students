/** One security issue found in the code. Every detector returns a list of these. */

export type Severidad = 'CRITICA' | 'ALTA' | 'MEDIA' | 'BAJA';

/** The 12 categories. A union type keeps the detectors, the registry and the database in sync at compile time. */
export type TipoVulnerabilidad =
  | 'SQL_INJECTION'
  | 'XSS'
  | 'HARDCODED_SECRETS'
  | 'WEAK_CRYPTO'
  | 'NOSQL_INJECTION'
  | 'PATH_TRAVERSAL'
  | 'PROTOTYPE_POLLUTION'
  | 'CORS_MISCONFIGURATION'
  | 'INSECURE_SESSION_COOKIES'
  | 'SSRF'
  | 'DANGEROUS_FUNCTIONS'
  | 'SENSITIVE_DATA_LOGGING';

export interface HallazgoProps {
  tipo: TipoVulnerabilidad;
  severidad: Severidad;
  linea: number;
  columna?: number;
  codigoFragmento: string;
  explicacion: string;
  recomendacion: string;
}

/** Immutable: detectors create it and nothing changes it later. */
export class Hallazgo {
  readonly tipo: TipoVulnerabilidad;
  readonly severidad: Severidad;
  readonly linea: number;
  readonly columna?: number;
  readonly codigoFragmento: string;
  readonly explicacion: string;
  readonly recomendacion: string;

  constructor(props: HallazgoProps) {
    this.tipo = props.tipo;
    this.severidad = props.severidad;
    this.linea = props.linea;
    this.columna = props.columna;
    this.codigoFragmento = props.codigoFragmento;
    this.explicacion = props.explicacion;
    this.recomendacion = props.recomendacion;
  }

  toJSON() {
    return {
      tipo: this.tipo,
      severidad: this.severidad,
      linea: this.linea,
      columna: this.columna,
      codigoFragmento: this.codigoFragmento,
      explicacion: this.explicacion,
      recomendacion: this.recomendacion,
    };
  }
}
