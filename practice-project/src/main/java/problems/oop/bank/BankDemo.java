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
