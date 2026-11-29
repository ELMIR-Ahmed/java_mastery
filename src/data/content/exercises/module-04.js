import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 4 — Méthodes et références. */
export default [
  outputQuestion('m04-e01', java`
static void addBonus(int points) {
    points += 100;
}

int loyaltyPoints = 50;
addBonus(loyaltyPoints);
System.out.println(loyaltyPoints);`,
  ['150', '50', '100', 'Erreur de compilation'], 1,
  'La méthode reçoit une **copie** de la valeur. Modifier `points` ne touche pas la variable de l’appelant.'),

  outputQuestion('m04-e02', java`
static void tag(StringBuilder id) {
    id.append("-OK");
}

static void reset(StringBuilder id) {
    id = new StringBuilder("NEW");
}

StringBuilder orderId = new StringBuilder("CMD");
tag(orderId);
reset(orderId);
System.out.println(orderId);`,
  ['CMD', 'CMD-OK', 'NEW', 'NEW-OK'], 1,
  '`tag` modifie l’objet pointé par la copie de la référence : modification visible. `reset` réaffecte sa copie locale vers un nouvel objet : l’appelant ne voit rien. C’est exactement le passage par valeur des références.'),

  outputQuestion('m04-e03', java`
static void log(long value)    { System.out.println("long"); }
static void log(Integer value) { System.out.println("Integer"); }
static void log(int... values) { System.out.println("varargs"); }

log(5);`,
  ['long', 'Integer', 'varargs', 'Erreur de compilation : appel ambigu'], 0,
  'Le compilateur cherche d’abord sans boxing ni varargs : l’élargissement `int → long` suffit. Le boxing (`Integer`) n’est essayé qu’en deuxième phase, et les varargs en dernier.'),

  outputQuestion('m04-e04', java`
static void audit(Object event) { System.out.println("Object"); }
static void audit(String event) { System.out.println("String"); }

audit(null);`,
  ['Object', 'String', 'Une NullPointerException est levée', 'Erreur de compilation'], 1,
  '`null` est compatible avec les deux. Le compilateur choisit la méthode la **plus spécifique** : `String` est un sous-type d’`Object`.'),

  conceptQuestion('m04-e05', 'Que se passe-t-il ?',
    ['« String » est affiché', '« Integer » est affiché', 'Erreur de compilation : l’appel est ambigu', 'Une NullPointerException est levée'], 2,
    '`String` et `Integer` n’ont aucun lien d’héritage : aucune des deux méthodes n’est plus spécifique que l’autre. Le compilateur refuse l’appel. Un cast lève l’ambiguïté : `track((String) null)`.',
    java`
static void track(String id)  { System.out.println("String"); }
static void track(Integer id) { System.out.println("Integer"); }

track(null);`),

  trueFalse('m04-e06', 'Java passe les objets par référence.', false,
    'Java passe **toujours par valeur**. Pour un objet, la valeur copiée est la référence : la méthode peut modifier l’objet pointé, mais elle ne peut pas faire pointer la variable de l’appelant vers un autre objet.'),

  conceptQuestion('m04-e07', 'Quelle ligne compile dans la méthode `read()` ?',
    ['`return value;`', '`return this.total;`', '`return total;`', '`return super.hashCode();`'], 2,
    'Une méthode `static` n’a pas d’objet courant : ni `this`, ni `super`, ni accès direct aux champs d’instance comme `value`. Elle peut en revanche utiliser les membres `static` comme `total`.',
    java`
class Counter {
    static int total;
    int value;

    static int read() {
        // ???
    }
}`),

  outputQuestion('m04-e08', java`
final List<String> roles = new ArrayList<>();
roles.add("ADMIN");
roles.add("USER");
System.out.println(roles.size());`,
  ['0', '2', 'Erreur de compilation', 'Une UnsupportedOperationException est levée'], 1,
  '`final` empêche seulement de réaffecter la variable `roles`. L’objet `ArrayList` reste modifiable. Pour une liste non modifiable, il faut `List.of(...)` ou `List.copyOf(...)`.'),

  outputQuestion('m04-e09', java`
static int count(String... parts) {
    return parts.length;
}

System.out.println(count() + " " + count("api", "v2"));`,
  ['0 2', 'Une NullPointerException est levée', '1 2', 'Erreur de compilation'], 0,
  'Sans argument, le paramètre varargs reçoit un tableau **vide** (et non `null`) : sa longueur vaut 0.'),

  outputQuestion('m04-e10', java`
List<String> original = new ArrayList<>(List.of("CMD-1"));
List<String> backup = original;
backup.add("CMD-2");
System.out.println(original.size());`,
  ['1', '2', 'Erreur de compilation', 'Une UnsupportedOperationException est levée'], 1,
  '`backup = original` copie la **référence** : les deux variables désignent la même liste (aliasing). Pour une vraie copie : `new ArrayList<>(original)`.'),
];
