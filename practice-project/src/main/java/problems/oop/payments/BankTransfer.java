package problems.oop.payments;

/**
 * Virement bancaire : 150 centimes pour un montant inférieur à 10 000 centimes,
 * gratuit à partir de 10 000 centimes.
 */
public class BankTransfer implements PaymentMethod {

    @Override
    public String label() {
        return "Virement";
    }

    @Override
    public long feeCents(long amountCents) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }
}
