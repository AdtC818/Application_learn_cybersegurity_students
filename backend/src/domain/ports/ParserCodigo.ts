import type { File as BabelFile } from '@babel/types';

/**
 * Parser port. It returns Babel's AST type on purpose: a neutral AST would force every
 * detector to rewrite tree traversal. Another parser would need to produce a Babel-compatible AST.
 */
export interface ParserCodigo {
  /** Parses the code into an AST. Throws ErrorParseo when the code has a syntax error. */
  parsear(codigoFuente: string): BabelFile;
}

/** Thrown when the code has a syntax error. It lives in the domain so callers do not depend on Babel's errors. */
export class ErrorParseo extends Error {
  constructor(mensaje: string, readonly causaOriginal?: unknown) {
    super(mensaje);
    this.name = 'ErrorParseo';
  }
}
