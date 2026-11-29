import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 6 — Copies et immuabilité. */
export default [
  outputQuestion('m06-e01', java`
List<StringBuilder> names = new ArrayList<>(List.of(new StringBuilder("Salma")));
List<StringBuilder> copy = new ArrayList<>(names);
copy.get(0).append(" I.");
copy.add(new StringBuilder("Omar"));
System.out.println(names.size() + " " + names.get(0));`,
  ['1 Salma', '1 Salma I.', '2 Salma I.', '2 Salma'], 1,
  '`new ArrayList<>(names)` est une copie **superficielle** : la liste est nouvelle (ajouter « Omar » ne touche pas `names`), mais le `StringBuilder` est partagé. Le modifier via `copy` le modifie aussi pour `names`.'),

  outputQuestion('m06-e02', java`
List<String> roles = new ArrayList<>(List.of("USER"));
List<String> view = Collections.unmodifiableList(roles);
List<String> snapshot = List.copyOf(roles);
roles.add("ADMIN");
System.out.println(view.size() + " " + snapshot.size());`,
  ['1 1', '2 1', '2 2', 'Une UnsupportedOperationException est levée'], 1,
  '`unmodifiableList` renvoie une **vue** : elle reflète les changements de `roles`. `List.copyOf` renvoie une **copie** figée au moment de l’appel. Seule la vue interdit les modifications, pas la liste d’origine.'),

  outputQuestion('m06-e03', java`
String[] countries = {"MA", "FR"};
List<String> list = Arrays.asList(countries);
list.set(1, "SN");
System.out.println(countries[1]);`,
  ['FR', 'SN', 'Une UnsupportedOperationException est levée', 'null'], 1,
  '`Arrays.asList` renvoie une vue de taille fixe **adossée au tableau** : `set()` est autorisé et écrit directement dans le tableau.'),

  outputQuestion('m06-e04', java`
List<String> list = Arrays.asList("MA", "FR");
list.add("SN");
System.out.println(list);`,
  ['[MA, FR, SN]', '[MA, FR]', 'Une UnsupportedOperationException est levée', 'Erreur de compilation'], 2,
  'La liste renvoyée par `Arrays.asList` a une taille fixe : `add()` et `remove()` lèvent une `UnsupportedOperationException`. Le code compile, car le type déclaré est `List`.'),

  outputQuestion('m06-e05', java`
List<String> tags = new ArrayList<>();
tags.add(null);
List<String> copy = List.copyOf(tags);
System.out.println(copy.size());`,
  ['1', '0', 'Une NullPointerException est levée', 'Une UnsupportedOperationException est levée'], 2,
  '`List.copyOf`, comme `List.of`, refuse les éléments `null` et lève une `NullPointerException`. `Collections.unmodifiableList` et `stream().toList()` les acceptent.'),

  conceptQuestion('m06-e06', 'Laquelle de ces règles ne fait **pas** partie de la recette d’une classe immuable ?',
    ['Déclarer la classe `final`', 'Faire une copie défensive des objets mutables reçus', 'Déclarer tous les champs `public final` pour éviter les getters', 'Renvoyer un nouvel objet au lieu de modifier l’état'], 2,
    'Les champs doivent être `private final`. Un champ `public final` qui référence un objet mutable (une `List`, un tableau) permettrait à n’importe qui de modifier son contenu, et il empêche de changer l’implémentation interne plus tard.'),

  trueFalse('m06-e07', 'Un record dont un composant est une `List<String>` est totalement immuable, sans précaution supplémentaire.', false,
    'Le champ du record est `final`, mais la liste qu’il référence peut rester mutable. Il faut une copie défensive dans le constructeur compact : `items = List.copyOf(items);`.'),

  outputQuestion('m06-e08', java`
int[] quantities = {1, 2, 3};
int[] copy = quantities.clone();
copy[0] = 99;
System.out.println(quantities[0]);`,
  ['99', '1', 'Erreur de compilation', 'Une CloneNotSupportedException est levée'], 1,
  '`clone()` sur un tableau crée un nouveau tableau. Pour des primitifs, c’est une copie complète : modifier la copie ne touche pas l’original. Pour un tableau d’objets, ce serait une copie superficielle.'),

  outputQuestion('m06-e09', java`
record Cart(List<String> items) { }

List<String> items = new ArrayList<>(List.of("SKU-1"));
Cart cart = new Cart(items);
items.add("SKU-2");
System.out.println(cart.items().size());`,
  ['1', '2', 'Une UnsupportedOperationException est levée', 'Erreur de compilation'], 1,
  'Sans copie défensive, le record garde une référence vers la liste de l’appelant : l’ajout de « SKU-2 » est visible dans le panier. Avec `items = List.copyOf(items);` dans un constructeur compact, on obtiendrait 1.'),
];
