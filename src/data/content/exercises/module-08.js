import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 8 — Wrappers et autoboxing. */
export default [
  outputQuestion('m08-e01', java`
Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println((a == b) + " " + (c == d));`,
  ['true true', 'true false', 'false false', 'false true'], 1,
  'L’autoboxing utilise `Integer.valueOf`, qui renvoie des objets en cache entre -128 et 127. 127 désigne donc le même objet ; 128 crée deux objets distincts, et `==` compare les références.'),

  outputQuestion('m08-e02', java`
Long firstCustomerId = 1000L;
Long secondCustomerId = 1000L;
System.out.println(firstCustomerId == secondCustomerId ? "même client" : "clients différents");`,
  ['même client', 'clients différents', 'Erreur de compilation', 'Une NullPointerException est levée'], 1,
  '`Long` a le même cache que `Integer` (-128 à 127). Au-delà, `==` compare deux objets différents. Un bug classique qui n’apparaît qu’à partir du 128e client : utilisez `equals()`.'),

  outputQuestion('m08-e03', java`
Map<String, Integer> stock = new HashMap<>();
int quantity = stock.get("SKU-404");
System.out.println(quantity);`,
  ['0', 'null', 'Une NullPointerException est levée', 'Erreur de compilation'], 2,
  '`get()` renvoie `null` pour une clé absente. L’affecter à un `int` provoque un unboxing de `null`, donc une `NullPointerException`. Utilisez `getOrDefault("SKU-404", 0)`.'),

  outputQuestion('m08-e04', java`
Map<String, Integer> limits = new HashMap<>();
boolean premium = true;
Integer limit = premium ? limits.get("premium") : 0;
System.out.println(limit);`,
  ['null', '0', 'Une NullPointerException est levée', 'Erreur de compilation'], 2,
  'Le ternaire mélange un `Integer` et un `int` : son type est `int`. La valeur `null` renvoyée par `get()` est donc unboxée, ce qui lève une `NullPointerException`, même si le résultat est ensuite affecté à un `Integer`.'),

  outputQuestion('m08-e05', java`
List<Integer> orderIds = new ArrayList<>(List.of(10, 20, 30));
orderIds.remove(1);
orderIds.remove(Integer.valueOf(10));
System.out.println(orderIds);`,
  ['[30]', '[20, 30]', '[10, 30]', '[]'], 0,
  '`remove(1)` appelle `remove(int index)` : il supprime l’élément à l’index 1, soit 20. `remove(Integer.valueOf(10))` appelle `remove(Object)` : il supprime la valeur 10. Il reste `[30]`.'),

  outputQuestion('m08-e06', java`
Integer i = 1;
Long l = 1L;
System.out.println(i.equals(l) + " " + (i.longValue() == l));`,
  ['true true', 'false true', 'false false', 'true false'], 1,
  '`Integer.equals()` renvoie `false` dès que l’argument n’est pas un `Integer`, même si la valeur est identique. La comparaison `long == Long` unboxe `l` et compare deux valeurs numériques.'),

  outputQuestion('m08-e07', java`
System.out.println(Boolean.parseBoolean("TRUE") + " " + Boolean.parseBoolean("yes"));`,
  ['true true', 'true false', 'Une IllegalArgumentException est levée', 'false false'], 1,
  '`parseBoolean` renvoie `true` seulement pour « true », sans tenir compte de la casse. Toute autre chaîne, y compris « yes » ou `null`, donne `false`, sans exception.'),

  outputQuestion('m08-e08', java`
System.out.println(Integer.parseInt(" 42") + 1);`,
  ['43', '421', 'Une NumberFormatException est levée', '42'], 2,
  '`parseInt` n’accepte pas d’espace : il faut d’abord appeler `strip()`. C’est pourquoi on valide et nettoie toujours les paramètres reçus d’une requête HTTP.'),

  trueFalse('m08-e09', '`new Integer(42)` est la façon recommandée de créer un `Integer`.', false,
    'Ce constructeur est déprécié et marqué pour suppression. `Integer.valueOf(42)`, ou simplement l’autoboxing, réutilise les objets du cache et évite des allocations inutiles.'),
];
