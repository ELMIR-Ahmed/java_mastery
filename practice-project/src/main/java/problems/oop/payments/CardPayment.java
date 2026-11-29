package problems.oop.payments;

/**
 * Carte bancaire : 1,5 % du montant, arrondi au centime le plus proche
 * (un demi-centime est arrondi au centime supérieur), avec un minimum de 25 centimes.
 */
public class CardPayment implements PaymentMethod {

    @Override
    public String label() {
        return "Carte bancaire";
    }

    @Override
    public long feeCents(long amountCents) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }
}
