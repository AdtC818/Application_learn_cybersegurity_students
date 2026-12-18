import { parse } from '@babel/parser';
import type { File as BabelFile } from '@babel/types';
import { ParserCodigo, ErrorParseo } from '../../domain/ports/ParserCodigo';

/**
 * The only file that imports @babel/parser. The code is only parsed and never run,
 * because submitted code is untrusted input.
 */
export class BabelParserAdapter implements ParserCodigo {
  parsear(codigoFuente: string): BabelFile {
    try {
      return parse(codigoFuente, {
        sourceType: 'unambiguous',
        // Accept JS, TS and JSX, so the detectors always get a standard AST.
        plugins: ['typescript', 'jsx'],
        errorRecovery: false,
      });
    } catch (error) {
      throw new ErrorParseo(
        'No se pudo analizar el código: contiene un error de sintaxis.',
        error,
      );
    }
  }
}
