/**
 * Compare la sortie d'un programme à la sortie attendue, ligne par ligne,
 * à la manière d'un juge en ligne.
 *
 * Règles de normalisation, identiques pour les deux côtés :
 * - fins de ligne Windows (\r\n) converties en \n ;
 * - espaces en fin de ligne ignorés ;
 * - lignes vides en fin de sortie ignorées.
 */
export class OutputChecker {
  /**
   * @param {string} text
   * @returns {string[]}
   */
  static normalize(text) {
    const lines = String(text ?? '')
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((line) => line.replace(/\s+$/, ''));
    while (lines.length > 0 && lines.at(-1) === '') lines.pop();
    return lines;
  }

  /**
   * @param {string[]} expectedLines
   * @param {string} actualText
   * @returns {{passed: number, total: number, success: boolean, lines: Array<{index: number, expected: string, actual: string | null, ok: boolean}>, extraLines: number}}
   */
  check(expectedLines, actualText) {
    const expected = OutputChecker.normalize(expectedLines.join('\n'));
    const actual = OutputChecker.normalize(actualText);
    const lines = expected.map((exp, index) => {
      const act = index < actual.length ? actual[index] : null;
      return { index, expected: exp, actual: act, ok: act === exp };
    });
    const passed = lines.filter((l) => l.ok).length;
    const extraLines = Math.max(0, actual.length - expected.length);
    return {
      passed,
      total: expected.length,
      success: passed === expected.length && extraLines === 0,
      lines,
      extraLines,
    };
  }
}
