import { p, list, java } from '../blocks.js';

const TODO = `        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");`;

/** Construit un fichier dont seul le corps des méthodes diffère entre squelette et solution. */
const twoVersions = (template, bodies) => ({
  skeleton: template.replace(/\{\{(\w+)\}\}/g, () => TODO),
  solution: template.replace(/\{\{(\w+)\}\}/g, (_, key) => bodies[key]
    .replace(/^\n/, '')
    .replace(/\s+$/, '')
    .split('\n')
    .map((line) => (line ? `        ${line}` : ''))
    .join('\n')),
});

/* ---------- p11 : frais de paiement ---------- */

const paymentMethod = java`
package problems.oop.payments;

/**
 * Un moyen de paiement. Fichier fourni : ne le modifiez pas.
 */
public interface PaymentMethod {

    /** @return le nom affiché au client */
    String label();

    /**
     * @param amountCents montant de l'achat en centimes, strictement positif
     * @return les frais facturés pour ce montant, en centimes
     */
    long feeCents(long amountCents);
}
`;

const methodTemplate = (name, label, doc) => java`
package problems.oop.payments;

/**
 * ${doc}
 */
public class ${name} implements PaymentMethod {

    @Override
    public String label() {
        return "${label}";
    }

    @Override
    public long feeCents(long amountCents) {
{{fee}}
    }
}
`;

const cardPayment = twoVersions(
  methodTemplate('CardPayment', 'Carte bancaire', 'Carte bancaire : 1,5 % du montant, arrondi au centime le plus proche\n * (un demi-centime est arrondi au centime supérieur), avec un minimum de 25 centimes.'),
  { fee: 'return Math.max(25, (amountCents * 15 + 500) / 1000);' },
);

const bankTransfer = twoVersions(
  methodTemplate('BankTransfer', 'Virement', 'Virement bancaire : 150 centimes pour un montant inférieur à 10 000 centimes,\n * gratuit à partir de 10 000 centimes.'),
  { fee: 'return amountCents < 10_000 ? 150 : 0;' },
);

const mobileWallet = twoVersions(
  methodTemplate('MobileWallet', 'Portefeuille mobile', 'Portefeuille mobile : 2 % du montant, arrondi au centime inférieur,\n * plafonné à 500 centimes.'),
  { fee: 'return Math.min(500, amountCents * 2 / 100);' },
);

const feeCalculator = twoVersions(java`
package problems.oop.payments;

import java.util.List;

/**
 * Choisit le moyen de paiement le moins cher pour un montant donné.
 */
public final class FeeCalculator {

    private FeeCalculator() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param methods moyens de paiement disponibles, dans l'ordre de préférence
     * @param amountCents montant de l'achat, strictement positif
     * @return le moyen de paiement aux frais les plus bas ; en cas d'égalité, le premier de la liste
     * @throws IllegalArgumentException si la liste est null ou vide, ou si le montant n'est pas strictement positif
     */
    public static PaymentMethod cheapest(List<PaymentMethod> methods, long amountCents) {
{{cheapest}}
    }
}
`, {
  cheapest: java`
if (methods == null || methods.isEmpty()) {
    throw new IllegalArgumentException("Au moins un moyen de paiement est requis");
}
if (amountCents <= 0) {
    throw new IllegalArgumentException("Le montant doit être strictement positif : " + amountCents);
}
PaymentMethod best = methods.get(0);
long bestFee = best.feeCents(amountCents);
for (PaymentMethod method : methods) {
    long fee = method.feeCents(amountCents);
    if (fee < bestFee) {
        best = method;
        bestFee = fee;
    }
}
return best;`,
});

const paymentDemo = java`
package problems.oop.payments;

import java.util.List;

/**
 * Démonstration. Fichier fourni : ne le modifiez pas.
 * Lancez ce main et comparez sa sortie avec la sortie attendue sur la plateforme.
 */
public class PaymentDemo {

    public static void main(String[] args) {
        List<PaymentMethod> methods = List.of(new CardPayment(), new BankTransfer(), new MobileWallet());

        for (PaymentMethod method : methods) {
            System.out.println(method.label() + " : " + method.feeCents(5_000));
        }
        for (long amount : new long[] {1_000, 5_000, 50_000}) {
            System.out.println(amount + " -> " + FeeCalculator.cheapest(methods, amount).label());
        }
    }
}
`;

/* ---------- p12 : compte bancaire ---------- */

const insufficientFunds = java`
package problems.oop.bank;

/**
 * Levée quand un débit dépasse le solde. Fichier fourni : ne le modifiez pas.
 */
public class InsufficientFundsException extends RuntimeException {

    public InsufficientFundsException(String accountId, long balanceCents, long requestedCents) {
        super("Solde insuffisant sur " + accountId + " : solde " + balanceCents + ", demandé " + requestedCents);
    }
}
`;

const transaction = java`
package problems.oop.bank;

/**
 * Une opération enregistrée sur un compte. Fichier fourni : ne le modifiez pas.
 *
 * @param type DEPOSIT, WITHDRAWAL, TRANSFER_IN ou TRANSFER_OUT
 * @param amountCents montant de l'opération, en centimes
 */
public record Transaction(String type, long amountCents) {
}
`;

const bankAccountSkeleton = java`
package problems.oop.bank;

import java.util.List;

/**
 * Un compte bancaire encapsulé : son solde ne peut changer qu'à travers
 * des opérations qui respectent les règles métier.
 *
 * Règles :
 * - l'identifiant du compte est obligatoire (ni null, ni vide) ;
 * - tout montant doit être strictement positif ;
 * - le solde ne devient jamais négatif ;
 * - chaque opération réussie est enregistrée dans l'historique ;
 * - une opération refusée ne modifie rien (ni solde, ni historique) ;
 * - l'historique renvoyé ne permet pas de modifier le compte.
 */
public class BankAccount {

    // TODO : déclarez les champs nécessaires

    /**
     * @param accountId identifiant du compte
     * @throws IllegalArgumentException si accountId est null ou vide
     */
    public BankAccount(String accountId) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public String getAccountId() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public long getBalanceCents() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * Crédite le compte et enregistre une transaction DEPOSIT.
     * @throws IllegalArgumentException si le montant n'est pas strictement positif
     */
    public void deposit(long amountCents) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * Débite le compte et enregistre une transaction WITHDRAWAL.
     * @throws IllegalArgumentException si le montant n'est pas strictement positif
     * @throws InsufficientFundsException si le solde est insuffisant
     */
    public void withdraw(long amountCents) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * Vire un montant vers un autre compte : TRANSFER_OUT sur ce compte, TRANSFER_IN sur la cible.
     * @throws IllegalArgumentException si la cible est null, est ce même compte, ou si le montant est invalide
     * @throws InsufficientFundsException si le solde est insuffisant
     */
    public void transferTo(BankAccount target, long amountCents) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return l'historique des opérations, dans l'ordre ; toute tentative de modification
     *         de la liste renvoyée lève une UnsupportedOperationException
     */
    public List<Transaction> getTransactions() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }
}
`;

const bankAccountSolution = java`
package problems.oop.bank;

import java.util.ArrayList;
import java.util.List;

/**
 * Un compte bancaire encapsulé : son solde ne peut changer qu'à travers
 * des opérations qui respectent les règles métier.
 */
public class BankAccount {

    private final String accountId;
    private long balanceCents;
    private final List<Transaction> transactions = new ArrayList<>();

    public BankAccount(String accountId) {
        if (accountId == null || accountId.isBlank()) {
            throw new IllegalArgumentException("L'identifiant du compte est obligatoire");
        }
        this.accountId = accountId;
    }

    public String getAccountId() {
        return accountId;
    }

    public long getBalanceCents() {
        return balanceCents;
    }

    public void deposit(long amountCents) {
        requirePositive(amountCents);
        balanceCents += amountCents;
        transactions.add(new Transaction("DEPOSIT", amountCents));
    }

    public void withdraw(long amountCents) {
        requirePositive(amountCents);
        requireFunds(amountCents);
        balanceCents -= amountCents;
        transactions.add(new Transaction("WITHDRAWAL", amountCents));
    }

    public void transferTo(BankAccount target, long amountCents) {
        if (target == null) {
            throw new IllegalArgumentException("Le compte destinataire est obligatoire");
        }
        if (target == this || target.accountId.equals(accountId)) {
            throw new IllegalArgumentException("Impossible de virer vers le même compte");
        }
        requirePositive(amountCents);
        requireFunds(amountCents);
        balanceCents -= amountCents;
        target.balanceCents += amountCents;
        transactions.add(new Transaction("TRANSFER_OUT", amountCents));
        target.transactions.add(new Transaction("TRANSFER_IN", amountCents));
    }

    public List<Transaction> getTransactions() {
        return List.copyOf(transactions);
    }

    private static void requirePositive(long amountCents) {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("Le montant doit être strictement positif : " + amountCents);
        }
    }

    private void requireFunds(long amountCents) {
        if (amountCents > balanceCents) {
            throw new InsufficientFundsException(accountId, balanceCents, amountCents);
        }
    }
}
`;

const bankDemo = java`
package problems.oop.bank;

/**
 * Démonstration. Fichier fourni : ne le modifiez pas.
 * Lancez ce main et comparez sa sortie avec la sortie attendue sur la plateforme.
 */
public class BankDemo {

    public static void main(String[] args) {
        BankAccount salma = new BankAccount("MA-001");
        BankAccount omar = new BankAccount("MA-002");

        salma.deposit(10_000);
        salma.transferTo(omar, 2_500);
        omar.withdraw(1_000);

        System.out.println(salma.getBalanceCents());
        System.out.println(omar.getBalanceCents());
        System.out.println(salma.getTransactions().size());
        System.out.println(omar.getTransactions());

        try {
            omar.withdraw(5_000);
        } catch (InsufficientFundsException e) {
            System.out.println("Refusé : " + e.getMessage());
        }
        System.out.println(omar.getBalanceCents());
    }
}
`;

/* ---------- p13 : égalité des utilisateurs ---------- */

const user = twoVersions(java`
package problems.oop.users;

import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Un utilisateur, identifié par son adresse e-mail.
 *
 * Règles :
 * - l'e-mail est obligatoire ; il est stocké sans espaces aux extrémités et en minuscules ;
 * - un nom d'affichage null devient une chaîne vide ; il est stocké sans espaces aux extrémités ;
 * - deux utilisateurs sont égaux si et seulement si leurs e-mails normalisés sont égaux ;
 * - hashCode() respecte le contrat avec equals() ;
 * - toString() renvoie par exemple : User{email=salma@shop.ma, displayName=Salma}
 */
public final class User {

    private final String email;
    private final String displayName;

    /**
     * @throws IllegalArgumentException si l'e-mail est null ou vide
     */
    public User(String email, String displayName) {
{{constructor}}
    }

    public String getEmail() {
        return email;
    }

    public String getDisplayName() {
        return displayName;
    }

    @Override
    public boolean equals(Object o) {
{{equals}}
    }

    @Override
    public int hashCode() {
{{hashCode}}
    }

    @Override
    public String toString() {
{{toString}}
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        Set<User> subscribers = new HashSet<>();
        subscribers.add(new User("Salma@Shop.ma", "Salma"));
        subscribers.add(new User(" salma@shop.ma ", "Salma I."));
        System.out.println(subscribers.size());
        System.out.println(new User("omar@shop.ma", "Omar").equals(new User("OMAR@shop.ma", "O.")));
        System.out.println(new User("omar@shop.ma", "Omar").equals(null));
        System.out.println(new User("salma@shop.ma", " Salma "));
    }
}
`, {
  constructor: java`
if (email == null || email.isBlank()) {
    throw new IllegalArgumentException("L'e-mail est obligatoire");
}
this.email = email.strip().toLowerCase(Locale.ROOT);
this.displayName = displayName == null ? "" : displayName.strip();`,
  equals: java`
if (this == o) {
    return true;
}
if (!(o instanceof User other)) {
    return false;
}
return email.equals(other.email);`,
  hashCode: 'return email.hashCode();',
  toString: 'return "User{email=" + email + ", displayName=" + displayName + "}";',
});

export default [
  {
    id: 'p11',
    number: 11,
    slug: 'payment-fees',
    title: 'Frais des moyens de paiement',
    moduleId: 'm05',
    level: 'moyen',
    packageName: 'problems.oop.payments',
    summary: 'Implémenter trois moyens de paiement derrière une interface et choisir le moins cher par polymorphisme.',
    statement: [
      p('Une page de paiement e-commerce propose plusieurs moyens de paiement et veut recommander le moins cher au client. L’interface `PaymentMethod` est fournie.'),
      list([
        '`CardPayment` : 1,5 % du montant, arrondi au centime le plus proche (un demi-centime est arrondi au-dessus), **minimum 25 centimes** ;',
        '`BankTransfer` : **150 centimes** si le montant est inférieur à 10 000 centimes, **gratuit** sinon ;',
        '`MobileWallet` : 2 % du montant, arrondi au centime inférieur, **plafonné à 500 centimes** ;',
        '`FeeCalculator.cheapest(methods, amount)` renvoie le moyen aux frais les plus bas ; en cas d’égalité, le premier de la liste. Une liste `null` ou vide, ou un montant ≤ 0, lève une `IllegalArgumentException`.',
      ]),
      p('`FeeCalculator` ne doit contenir **aucun** `instanceof` ni `switch` sur le type : c’est tout l’intérêt du polymorphisme.'),
    ],
    examples: [
      { input: 'new CardPayment().feeCents(5_000)', output: '75' },
      { input: 'new MobileWallet().feeCents(50_000)', output: '500' },
      { input: 'cheapest(les trois moyens, 50_000).label()', output: '"Virement"' },
    ],
    constraints: ['Montants en centimes, `1 ≤ amountCents ≤ 10¹²`', 'Aucun `double` : calculs en entiers'],
    hints: [
      'Arrondir 1,5 % au plus proche en entiers : `(amount * 15 + 500) / 1000`.',
      '`Math.max` applique un minimum, `Math.min` un plafond.',
      'Dans `cheapest`, parcourez la liste en gardant le meilleur moyen trouvé et ses frais ; une comparaison stricte `<` garde le premier en cas d’égalité.',
    ],
    files: [
      { name: 'CardPayment.java', editable: true, ...cardPayment },
      { name: 'BankTransfer.java', editable: true, ...bankTransfer },
      { name: 'MobileWallet.java', editable: true, ...mobileWallet },
      { name: 'FeeCalculator.java', editable: true, ...feeCalculator },
      { name: 'PaymentMethod.java', editable: false, skeleton: paymentMethod, solution: paymentMethod },
      { name: 'PaymentDemo.java', editable: false, skeleton: paymentDemo, solution: paymentDemo },
    ],
    runClass: 'problems.oop.payments.PaymentDemo',
    expectedOutput: [
      'Carte bancaire : 75',
      'Virement : 150',
      'Portefeuille mobile : 100',
      '1000 -> Portefeuille mobile',
      '5000 -> Carte bancaire',
      '50000 -> Virement',
    ],
    testClass: 'problems.oop.payments.PaymentFeesTest',
    complexity: '`cheapest` : temps O(n) pour n moyens de paiement, mémoire O(1).',
    explanation: 'Chaque classe connaît sa propre règle de frais ; `FeeCalculator` ne manipule que l’interface. Ajouter un nouveau moyen de paiement (un paiement fractionné, par exemple) ne demandera aucune modification de `FeeCalculator` : c’est le principe ouvert/fermé.',
  },
  {
    id: 'p12',
    number: 12,
    slug: 'bank-account',
    title: 'Compte bancaire encapsulé',
    moduleId: 'm05',
    level: 'moyen',
    packageName: 'problems.oop.bank',
    summary: 'Protéger le solde d’un compte par l’encapsulation : dépôts, retraits, virements atomiques et historique en lecture seule.',
    statement: [
      p('Vous développez le cœur d’une application bancaire. La classe `BankAccount` doit garantir qu’**aucun code extérieur ne peut mettre le compte dans un état incohérent**.'),
      list([
        'l’identifiant du compte est obligatoire ;',
        'tout montant doit être strictement positif ;',
        'le solde ne devient jamais négatif : un débit trop élevé lève une `InsufficientFundsException` (fournie) ;',
        'chaque opération réussie est ajoutée à l’historique (`DEPOSIT`, `WITHDRAWAL`, `TRANSFER_OUT`, `TRANSFER_IN`) ;',
        'une opération refusée ne modifie **rien**, ni le solde ni l’historique, sur aucun des deux comptes ;',
        'un virement vers le même compte est refusé ;',
        '`getTransactions()` renvoie une liste que l’appelant ne peut pas modifier.',
      ]),
    ],
    examples: [
      { input: 'deposit(10_000) puis withdraw(2_500) ; getBalanceCents()', output: '7500' },
      { input: 'withdraw(99_999) avec un solde de 7 500', output: 'InsufficientFundsException' },
      { input: 'getTransactions().add(...)', output: 'UnsupportedOperationException' },
    ],
    constraints: ['Montants en centimes, dans un `long`'],
    hints: [
      'Trois champs suffisent : l’identifiant (`final`), le solde et la liste des transactions (`final`).',
      'Vérifiez **toutes** les règles avant de modifier quoi que ce soit : c’est ce qui rend l’opération atomique.',
      '`List.copyOf(transactions)` renvoie une copie non modifiable. Pourquoi renvoyer directement le champ serait-il une faille ?',
    ],
    files: [
      { name: 'BankAccount.java', editable: true, skeleton: bankAccountSkeleton, solution: bankAccountSolution },
      { name: 'InsufficientFundsException.java', editable: false, skeleton: insufficientFunds, solution: insufficientFunds },
      { name: 'Transaction.java', editable: false, skeleton: transaction, solution: transaction },
      { name: 'BankDemo.java', editable: false, skeleton: bankDemo, solution: bankDemo },
    ],
    runClass: 'problems.oop.bank.BankDemo',
    expectedOutput: [
      '7500',
      '1500',
      '2',
      '[Transaction[type=TRANSFER_IN, amountCents=2500], Transaction[type=WITHDRAWAL, amountCents=1000]]',
      'Refusé : Solde insuffisant sur MA-002 : solde 1500, demandé 5000',
      '1500',
    ],
    testClass: 'problems.oop.bank.BankAccountTest',
    complexity: 'Chaque opération : temps O(1) amorti. `getTransactions()` : O(n) pour la copie.',
    explanation: 'Les champs sont privés et seules les opérations métier les modifient, après avoir validé toutes les règles. Un objet de la même classe peut accéder aux champs privés d’un autre objet de cette classe : c’est ce qui permet le virement. Renvoyer une copie non modifiable de l’historique empêche l’appelant de contourner les règles.',
  },
  {
    id: 'p13',
    number: 13,
    slug: 'user-equality',
    title: 'Égalité des utilisateurs',
    moduleId: 'm05',
    level: 'facile',
    packageName: 'problems.oop.users',
    summary: 'Redéfinir equals, hashCode et toString pour dédoublonner des abonnés identifiés par leur e-mail.',
    statement: [
      p('Le service newsletter stocke ses abonnés dans un `HashSet<User>`. Des doublons apparaissent, car une même personne s’inscrit avec `Salma@Shop.ma` puis ` salma@shop.ma `.'),
      list([
        'le constructeur refuse un e-mail `null` ou vide (`IllegalArgumentException`) ;',
        'l’e-mail est stocké sans espaces aux extrémités et en minuscules (`Locale.ROOT`) ;',
        'un nom d’affichage `null` devient `""` ; il est stocké sans espaces aux extrémités ;',
        'deux utilisateurs sont égaux si et seulement si leurs e-mails normalisés sont égaux ;',
        '`hashCode()` respecte le contrat avec `equals()` ;',
        '`toString()` renvoie `User{email=salma@shop.ma, displayName=Salma}`.',
      ]),
    ],
    examples: [
      { input: 'new User("Salma@Shop.ma", "A").equals(new User(" salma@shop.ma ", "B"))', output: 'true' },
      { input: 'new User("omar@shop.ma", "Omar").equals(null)', output: 'false' },
    ],
    constraints: ['La classe est `final` : pas de sous-classe à gérer dans `equals`'],
    hints: [
      'Normalisez l’e-mail **une seule fois**, dans le constructeur : `equals` et `hashCode` n’auront plus qu’à comparer des chaînes.',
      'Le pattern matching `o instanceof User other` gère aussi le cas `null`.',
      '`hashCode()` doit utiliser exactement les mêmes champs qu’`equals()` : ici, seulement l’e-mail.',
    ],
    files: [{ name: 'User.java', editable: true, ...user }],
    runClass: 'problems.oop.users.User',
    expectedOutput: ['1', 'true', 'false', 'User{email=salma@shop.ma, displayName=Salma}'],
    testClass: 'problems.oop.users.UserTest',
    complexity: '`equals` et `hashCode` : temps O(k) pour un e-mail de k caractères.',
    explanation: 'En normalisant l’e-mail dans le constructeur, l’objet est cohérent dès sa création. `equals` et `hashCode` reposent sur un seul champ immuable : un utilisateur ne peut donc jamais « changer de casier » dans un `HashSet`.',
  },
];
