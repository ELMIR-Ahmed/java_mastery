package problems.references;

import java.util.ArrayList;
import java.util.List;

/**
 * Applique des remises commerciales sur des factures.
 */
public final class DiscountService {

    private DiscountService() {
        // classe utilitaire : pas d'instance
    }

    /**
     * Crée une nouvelle facture remisée. La facture d'origine et ses lignes ne doivent
     * jamais être modifiées, et la nouvelle facture ne doit partager aucune ligne avec elle.
     * Prix remisé d'une ligne = prix unitaire × (100 - percent) / 100, en division entière.
     *
     * @param original facture d'origine
     * @param percent pourcentage de remise, entre 0 et 100
     * @return une nouvelle facture, avec le même numéro et des lignes remisées
     * @throws IllegalArgumentException si original vaut null ou si percent est hors de [0, 100]
     */
    public static Invoice applyDiscount(Invoice original, int percent) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        Invoice original = new Invoice("FAC-2026-118", List.of(
                new InvoiceLine("Clavier mécanique", 2, 4_990),
                new InvoiceLine("Souris sans fil", 1, 2_500)));

        Invoice discounted = applyDiscount(original, 10);
        System.out.println(original.totalCents());
        System.out.println(discounted.totalCents());
        System.out.println(original.getLines().get(0) != discounted.getLines().get(0));
        discounted.getLines().get(0).setUnitPriceCents(0);
        System.out.println(original.totalCents());
    }
}
