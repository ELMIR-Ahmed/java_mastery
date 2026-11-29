package problems.oop.bank;

/**
 * Levée quand un débit dépasse le solde. Fichier fourni : ne le modifiez pas.
 */
public class InsufficientFundsException extends RuntimeException {

    public InsufficientFundsException(String accountId, long balanceCents, long requestedCents) {
        super("Solde insuffisant sur " + accountId + " : solde " + balanceCents + ", demandé " + requestedCents);
    }
}
