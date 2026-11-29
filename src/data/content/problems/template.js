/**
 * Construit le squelette et la solution d'une classe Java à partir
 * d'une seule description : le main et les signatures ne sont écrits
 * qu'une fois, ce qui évite les incohérences entre les deux versions.
 */

const TODO_BODY = `        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");`;

const indent = (text, spaces) => text
  .replace(/^\n/, '')
  .replace(/\s+$/, '')
  .split('\n')
  .map((line) => (line.trim() === '' ? '' : ' '.repeat(spaces) + line))
  .join('\n');

/**
 * @param {object} spec
 * @param {string} spec.pkg package Java
 * @param {string[]} [spec.imports]
 * @param {string} spec.doc Javadoc de la classe (sans les délimiteurs)
 * @param {string} spec.name nom de la classe
 * @param {string} [spec.fields] constantes communes aux deux versions
 * @param {Array<{doc: string, signature: string, body: string}>} spec.methods méthodes à implémenter
 * @param {string} [spec.helpers] méthodes privées présentes uniquement dans la solution
 * @param {string} spec.main corps de la méthode main
 * @param {string} [spec.mainThrows] exceptions déclarées par le main, par exemple "IOException"
 * @returns {{skeleton: string, solution: string}}
 */
export function utilityClass({ pkg, imports = [], doc, name, fields = '', methods, helpers = '', main, mainThrows = '' }) {
  const header = [
    `package ${pkg};`,
    '',
    ...(imports.length > 0 ? [...imports.map((i) => `import ${i};`), ''] : []),
    '/**',
    ...doc.trim().split('\n').map((line) => ` * ${line}`.trimEnd()),
    ' */',
    `public final class ${name} {`,
    '',
    ...(fields ? [indent(fields, 4), ''] : []),
    `    private ${name}() {`,
    '        // classe utilitaire : pas d\'instance',
    '    }',
    '',
  ].join('\n');

  const renderMethods = (withSolution) => methods.map((m) => [
    '    /**',
    ...m.doc.trim().split('\n').map((line) => `     * ${line}`.trimEnd()),
    '     */',
    `    ${m.signature} {`,
    withSolution ? indent(m.body, 8) : TODO_BODY,
    '    }',
  ].join('\n')).join('\n\n');

  const mainBlock = [
    '    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */',
    `    public static void main(String[] args)${mainThrows ? ` throws ${mainThrows}` : ''} {`,
    indent(main, 8),
    '    }',
  ].join('\n');

  const build = (withSolution) => [
    header,
    renderMethods(withSolution),
    '',
    ...(withSolution && helpers ? [indent(helpers, 4), ''] : []),
    mainBlock,
    '}',
    '',
  ].join('\n');

  return { skeleton: build(false), solution: build(true) };
}

/**
 * Construit squelette et solution à partir d'un gabarit de fichier complet :
 * chaque marqueur {{nom}} devient « TODO » dans le squelette et le corps
 * correspondant dans la solution (indenté de 8 espaces).
 * @param {string} template code Java avec des marqueurs {{nom}}
 * @param {Record<string, string>} bodies corps des méthodes, par marqueur
 * @returns {{skeleton: string, solution: string}}
 */
export function twoVersions(template, bodies) {
  return {
    skeleton: template.replace(/\{\{(\w+)\}\}/g, () => TODO_BODY),
    solution: template.replace(/\{\{(\w+)\}\}/g, (_, key) => indent(bodies[key], 8)),
  };
}
