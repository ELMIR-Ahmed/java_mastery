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
