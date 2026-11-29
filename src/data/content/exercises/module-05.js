import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 5 — Programmation orientée objet. */
export default [
  outputQuestion('m05-e01', java`
class BaseService {
    BaseService() { System.out.print("A"); }
}

class PaymentService extends BaseService {
    PaymentService() { System.out.print("B"); }
}

new PaymentService();`,
  ['B', 'AB', 'BA', 'A'], 1,
  'Le constructeur de `PaymentService` commence par un appel implicite à `super()`. Le parent est donc construit en premier : « A », puis « B ».'),

  outputQuestion('m05-e02', java`
class Notifier {
    String channel = "generic";
    static String type() { return "Notifier"; }
    String describe() { return "notifier"; }
}

class SmsNotifier extends Notifier {
    String channel = "sms";
    static String type() { return "SmsNotifier"; }
    @Override String describe() { return "sms-notifier"; }
}

Notifier n = new SmsNotifier();
System.out.println(n.channel + " " + n.type() + " " + n.describe());`,
  ['sms SmsNotifier sms-notifier', 'generic Notifier sms-notifier', 'generic Notifier notifier', 'sms Notifier sms-notifier'], 1,
  'Les champs et les méthodes `static` sont **masqués**, pas redéfinis : c’est le type déclaré (`Notifier`) qui décide. Seule la méthode d’instance `describe()` est polymorphe et utilise le type réel (`SmsNotifier`).'),

  conceptQuestion('m05-e03', 'Le parent déclare `protected Number total() throws IOException`. Quelle redéfinition est **invalide** ?',
    ['`public Integer total()`', '`protected Number total() throws IOException`', '`private Number total()`', '`public Number total() throws FileNotFoundException`'], 2,
    'Une redéfinition ne peut pas **réduire** la visibilité : `private` est plus restrictif que `protected`. Un retour covariant (`Integer` est un `Number`), une visibilité plus large et une exception plus précise (`FileNotFoundException` hérite d’`IOException`) sont autorisés.'),

  trueFalse('m05-e04', 'Une classe peut implémenter plusieurs interfaces, mais n’hériter que d’une seule classe.', true,
    'Java interdit l’héritage multiple de classes, pour éviter les conflits d’état et de constructeurs. Une classe peut en revanche implémenter autant d’interfaces que nécessaire.'),

  conceptQuestion('m05-e05', 'La classe `User` redéfinit `equals()` mais pas `hashCode()`. Quel est le risque ?',
    ['Aucun, `hashCode()` n’est utilisé que par le garbage collector', 'Des doublons dans un `HashSet` et des clés introuvables dans une `HashMap`', 'Une erreur de compilation', 'Une `ClassCastException` à chaque appel de `equals()`'], 1,
    'Les collections de hachage utilisent d’abord `hashCode()` pour trouver le bon « casier », puis `equals()`. Deux objets égaux mais avec des `hashCode()` différents tombent dans des casiers différents : le contrat est rompu.'),

  conceptQuestion('m05-e06', 'Une classe implémente deux interfaces qui déclarent chacune une méthode `default String describe()`. Que se passe-t-il ?',
    ['La méthode de la première interface listée est utilisée', 'Erreur de compilation tant que la classe ne redéfinit pas `describe()`', 'Une exception est levée à l’appel', 'Les deux méthodes sont appelées l’une après l’autre'], 1,
    'Le compilateur ne choisit pas à votre place. La classe doit redéfinir `describe()` ; elle peut réutiliser l’une ou l’autre version avec `Auditable.super.describe()`.'),

  conceptQuestion('m05-e07', 'Que se passe-t-il à la compilation ?',
    ['Tout compile', 'Erreur : `VipCustomer` doit appeler explicitement un constructeur de `Customer`', 'Erreur : un constructeur ne peut pas être vide', 'Erreur : `Customer` doit être abstraite'], 1,
    'Le constructeur de `VipCustomer` contient un `super()` implicite. Or `Customer` n’a plus de constructeur sans paramètre, puisqu’il en déclare un autre. Il faut écrire `super("…")` explicitement.',
    java`
class Customer {
    Customer(String id) { }
}

class VipCustomer extends Customer {
    VipCustomer() { }
}`),

  conceptQuestion('m05-e08', 'Quelle affirmation est vraie ?',
    ['Une interface peut avoir un constructeur', 'Une classe abstraite peut avoir un constructeur', 'Une interface peut avoir des champs d’instance', 'Une classe abstraite ne peut pas avoir de méthode concrète'], 1,
    'Une classe abstraite peut avoir des champs, des constructeurs (appelés par les sous-classes via `super(...)`) et des méthodes concrètes. Une interface n’a ni constructeur ni champ d’instance : seulement des constantes.'),

  trueFalse('m05-e09', 'Une méthode `private` du parent peut être redéfinie dans une sous-classe.', false,
    'Une méthode `private` n’est pas visible dans la sous-classe, donc pas héritée. Une méthode de même signature dans l’enfant est une méthode **nouvelle**, sans lien avec celle du parent. Avec `@Override`, le compilateur signalerait l’erreur.'),

  outputQuestion('m05-e10', java`
class Base {
    Base() { System.out.println(describe()); }
    String describe() { return "base"; }
}

class Report extends Base {
    private String title = "Ventes";
    @Override String describe() { return "rapport " + title; }
}

new Report();`,
  ['base', 'rapport Ventes', 'rapport null', 'Une NullPointerException est levée'], 2,
  'Le constructeur de `Base` s’exécute **avant** l’initialisation des champs de `Report`. Il appelle la version redéfinie de `describe()`, qui lit `title` alors qu’il vaut encore `null`. C’est pourquoi on n’appelle jamais une méthode redéfinissable dans un constructeur.'),

  conceptQuestion('m05-e11', 'Laquelle de ces déclarations compile ?',
    ['`public class Report { abstract void render(); }`', '`public abstract class Report { abstract void render(); }`', '`public abstract final class Report { }`', '`public abstract class Report { abstract void render() { } }`'], 1,
    'Le mot-clé `abstract` se place dans l’en-tête, avant `class`. Une classe qui contient une méthode abstraite doit elle-même être déclarée `abstract` (option A refusée). `abstract` et `final` sont incompatibles (option C). Une méthode abstraite n’a pas de corps : elle se termine par un point-virgule (option D).'),
];
