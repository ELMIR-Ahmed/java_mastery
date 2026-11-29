import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 7 — Java moderne. */
export default [
  outputQuestion('m07-e01', java`
record Money(long cents, String currency) { }

Money price = new Money(1999, "MAD");
System.out.println(price.cents() + " " + price);`,
  ['1999 Money@1b6d3586', '1999 Money[cents=1999, currency=MAD]', 'Erreur de compilation : getCents() attendu', '1999 {cents=1999, currency=MAD}'], 1,
  'Un record génère des accesseurs qui portent le nom du composant (`cents()`, pas `getCents()`) et un `toString()` de la forme `Nom[composant=valeur, …]`.'),

  outputQuestion('m07-e02', java`
record Sku(String code) { }

System.out.println(new Sku("A-1").equals(new Sku("A-1")) + " " + (new Sku("A-1") == new Sku("A-1")));`,
  ['true true', 'true false', 'false false', 'false true'], 1,
  '`equals()` d’un record compare les composants : deux `Sku` de même code sont égaux. `==` compare toujours les références : deux `new` créent deux objets différents.'),

  outputQuestion('m07-e03', java`
record Email(String value) {
    public Email {
        value = value.strip().toLowerCase();
    }
}

System.out.println(new Email("  Salma@Shop.MA ").value());`,
  ['  Salma@Shop.MA ', 'salma@shop.ma', 'Erreur de compilation : value est final', 'Salma@Shop.MA'], 1,
  'Dans un constructeur compact, on réaffecte le **paramètre** `value`, pas le champ. Le champ est affecté automatiquement à la fin du constructeur, avec la valeur normalisée.'),

  outputQuestion('m07-e04', java`
enum Status { ACTIVE, SUSPENDED }

System.out.println(Status.valueOf("active"));`,
  ['ACTIVE', 'active', 'null', 'Une IllegalArgumentException est levée'], 3,
  '`valueOf` est sensible à la casse : « active » ne correspond à aucune constante. La méthode lève une `IllegalArgumentException`, elle ne renvoie jamais `null`.'),

  conceptQuestion('m07-e05', 'Une interface est déclarée `sealed interface PaymentMethod permits CardPayment, BankTransfer`. Quelle déclaration de `CardPayment` (une classe ordinaire, pas un record) est refusée ?',
    ['`public final class CardPayment implements PaymentMethod`', '`public non-sealed class CardPayment implements PaymentMethod`', '`public sealed class CardPayment implements PaymentMethod permits VisaPayment`', '`public class CardPayment implements PaymentMethod`'], 3,
    'Chaque sous-type autorisé doit préciser comment la hiérarchie continue : `final`, `sealed` ou `non-sealed`. Sans modificateur, le compilateur refuse. Les records et les enums sont implicitement `final`, ils n’ont donc pas besoin du mot-clé.'),

  outputQuestion('m07-e06', java`
interface Payment { }
record Card(long cents) implements Payment { }
record Transfer(long cents) implements Payment { }

static String route(Payment payment) {
    return switch (payment) {
        case Card c when c.cents() > 100_000 -> "manual-review";
        case Card c -> "card-gateway";
        case Transfer t -> "bank";
        default -> "unknown";
    };
}

System.out.println(route(new Card(250_000)) + " " + route(new Card(500)));`,
  ['card-gateway card-gateway', 'manual-review card-gateway', 'manual-review manual-review', 'Erreur de compilation'], 1,
  'Les `case` sont testés dans l’ordre. Le premier motif a une garde `when` : il ne s’applique qu’aux paiements par carte de plus de 100 000 centimes. Le second motif, plus général, attrape les autres cartes.'),

  trueFalse('m07-e07', 'Un record peut étendre une autre classe.', false,
    'Un record hérite implicitement de `java.lang.Record` et Java n’autorise qu’un seul parent : il ne peut donc pas utiliser `extends`. Il peut en revanche implémenter des interfaces.'),

  outputQuestion('m07-e08', java`
Object event = "ORDER_PAID";
if (event instanceof String s && s.startsWith("ORDER")) {
    System.out.println(s.length());
}`,
  ['10', '5', 'Erreur de compilation : s n’est pas définie', 'Rien'], 0,
  'Le motif `instanceof String s` déclare `s`, utilisable à droite du `&&` et dans le bloc. « ORDER_PAID » contient 10 caractères.'),

  outputQuestion('m07-e09', java`
List<String> steps = new ArrayList<>(List.of("cart", "payment", "confirmation"));
System.out.println(steps.getFirst() + " " + steps.reversed());`,
  ['cart [confirmation, payment, cart]', 'cart [cart, payment, confirmation]', 'confirmation [confirmation, payment, cart]', 'Erreur de compilation'], 0,
  'Depuis Java 21, les listes sont des collections séquencées : `getFirst()` renvoie le premier élément et `reversed()` une vue dans l’ordre inverse.'),
];
