package problems.oop.bank;

import java.util.List;

/**
 * Un compte bancaire encapsulé : son solde ne peut changer qu'à travers
 * des opérations qui respectent les règles métier.
 *
 * Règles :
 * - l'identifiant du compte est obligatoire (ni null, ni vide) ;
 * - tout montant doit être strictement positif ;
 * - le solde ne devient jamais négatif ;
 * - chaque opération réussie est enregistrée dans l'historique ;
 * - une opération refusée ne modifie rien (ni solde, ni historique) ;
 * - l'historique renvoyé ne permet pas de modifier le compte.
 */
public class BankAccount {

    // TODO : déclarez les champs nécessaires

    /**
     * @param accountId identifiant du compte
     * @throws IllegalArgumentException si accountId est null ou vide
     */
    public BankAccount(String accountId) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public String getAccountId() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public long getBalanceCents() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * Crédite le compte et enregistre une transaction DEPOSIT.
     * @throws IllegalArgumentException si le montant n'est pas strictement positif
     */
    public void deposit(long amountCents) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * Débite le compte et enregistre une transaction WITHDRAWAL.
     * @throws IllegalArgumentException si le montant n'est pas strictement positif
     * @throws InsufficientFundsException si le solde est insuffisant
     */
    public void withdraw(long amountCents) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * Vire un montant vers un autre compte : TRANSFER_OUT sur ce compte, TRANSFER_IN sur la cible.
     * @throws IllegalArgumentException si la cible est null, est ce même compte, ou si le montant est invalide
     * @throws InsufficientFundsException si le solde est insuffisant
     */
    public void transferTo(BankAccount target, long amountCents) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return l'historique des opérations, dans l'ordre ; toute tentative de modification
     *         de la liste renvoyée lève une UnsupportedOperationException
     */
    public List<Transaction> getTransactions() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }
}
