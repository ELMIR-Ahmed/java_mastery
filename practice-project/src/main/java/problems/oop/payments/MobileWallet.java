package problems.oop.payments;

/**
 * Portefeuille mobile : 2 % du montant, arrondi au centime inférieur,
 * plafonné à 500 centimes.
 */
public class MobileWallet implements PaymentMethod {

    @Override
    public String label() {
        return "Portefeuille mobile";
    }

    @Override
    public long feeCents(long amountCents) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }
}
