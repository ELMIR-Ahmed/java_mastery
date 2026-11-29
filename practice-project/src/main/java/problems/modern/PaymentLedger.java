package problems.modern;

import java.util.List;
import problems.modern.PaymentEvent.Authorized;
import problems.modern.PaymentEvent.Captured;
import problems.modern.PaymentEvent.Failed;
import problems.modern.PaymentEvent.Refunded;

/**
 * Traite les événements de paiement avec le pattern matching de Java 21.
 * Aucune méthode ne doit utiliser instanceof ni default : un switch sur la hiérarchie scellée suffit.
 */
public final class PaymentLedger {

    private PaymentLedger() {
        // classe utilitaire : pas d'instance
    }

    /**
     * Effet d'un événement sur le chiffre d'affaires :
     * Authorized : 0, Captured : +montant, Refunded : -montant, Failed : 0.
     * @throws IllegalArgumentException si event est null
     */
    public static long balanceImpact(PaymentEvent event) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * Description lisible d'un événement :
     * "Autorisation de 1500 centimes", "Encaissement de 1500 centimes",
     * "Remboursement de 500 centimes (article défectueux)", "Échec : carte expirée".
     * Un remboursement de plus de 100 000 centimes est préfixé par "[CONTRÔLE] ".
     */
    public static String describe(PaymentEvent event) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return la somme des effets de tous les événements
     */
    public static long netRevenue(List<PaymentEvent> events) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        List<PaymentEvent> events = List.of(
                new Authorized("PAY-1", 1_500),
                new Captured("PAY-1", 1_500),
                new Refunded("PAY-1", 500, "article défectueux"),
                new Failed("PAY-2", "carte expirée"),
                new Refunded("PAY-3", 250_000, "commande annulée"));
        for (PaymentEvent event : events) {
            System.out.println(describe(event));
        }
        System.out.println(netRevenue(events));
    }
}
