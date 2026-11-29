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
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }
}
