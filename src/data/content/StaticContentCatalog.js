/**
 * Catalogue du contenu pédagogique, construit à partir de données statiques.
 * Implémente le contrat ContentCatalog du domaine.
 *
 * Les index sont calculés une seule fois à la construction :
 * les recherches par identifiant se font en temps constant.
 */
export class StaticContentCatalog {
  /**
   * @param {object} content
   * @param {import('../../domain/ports/contracts.js').CourseModule[]} content.modules
   * @param {import('../../domain/ports/contracts.js').Exercise[]} content.exercises
   * @param {import('../../domain/ports/contracts.js').Problem[]} content.problems
   */
  constructor({ modules, exercises, problems }) {
    this._modules = [...modules].sort((a, b) => a.number - b.number);
    this._exercises = exercises;
    this._problems = [...problems].sort((a, b) => a.number - b.number);
    this.moduleIndex = new Map(this._modules.map((m) => [m.id, m]));
    this.exerciseIndex = new Map(exercises.map((e) => [e.id, e]));
    this.problemIndex = new Map(this._problems.map((p) => [p.id, p]));
  }

  modules() { return this._modules; }
  moduleById(id) { return this.moduleIndex.get(id); }
  exercises() { return this._exercises; }
  exercisesByModule(moduleId) { return this._exercises.filter((e) => e.moduleId === moduleId); }
  exerciseById(id) { return this.exerciseIndex.get(id); }
  problems() { return this._problems; }
  problemById(id) { return this.problemIndex.get(id); }
}
