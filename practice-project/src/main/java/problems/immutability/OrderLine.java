package problems.immutability;

/**
 * Une ligne de commande. Fichier fourni : ne le modifiez pas.
 * Un record dont tous les composants sont immuables est immuable.
 *
 * @param sku référence du produit
 * @param quantity quantité commandée
 * @param unitPriceCents prix unitaire en centimes
 */
public record OrderLine(String sku, int quantity, long unitPriceCents) {

    public long totalCents() {
        return quantity * unitPriceCents;
    }
}
