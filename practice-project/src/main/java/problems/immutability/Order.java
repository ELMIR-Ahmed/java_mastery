package problems.immutability;

import java.util.List;

/**
 * Une commande immuable.
 *
 * Règles :
 * - la classe ne peut pas avoir de sous-classe ;
 * - tous les champs sont privés et ne changent jamais après la construction ;
 * - l'identifiant est obligatoire (ni null, ni vide) et la commande contient au moins une ligne ;
 * - modifier la liste passée au constructeur ne modifie pas la commande ;
 * - la liste renvoyée par getLines() ne peut pas être modifiée ;
 * - withLine et withoutSku renvoient une NOUVELLE commande et laissent celle-ci intacte.
 */
public class Order {

    // TODO : déclarez les champs

    /**
     * @throws IllegalArgumentException si l'identifiant est null ou vide, ou si la liste est null ou vide
     */
    public Order(String id, List<OrderLine> lines) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public String getId() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public List<OrderLine> getLines() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** @return la somme des totaux des lignes, en centimes */
    public long totalCents() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** @return une nouvelle commande avec la ligne ajoutée à la fin */
    public Order withLine(OrderLine line) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return une nouvelle commande sans les lignes de cette référence
     * @throws IllegalStateException si la commande résultante n'aurait plus aucune ligne
     */
    public Order withoutSku(String sku) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }
}
