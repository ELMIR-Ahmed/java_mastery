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
