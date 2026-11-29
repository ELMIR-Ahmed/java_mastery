package problems.oop.bank;

/**
 * Une opération enregistrée sur un compte. Fichier fourni : ne le modifiez pas.
 *
 * @param type DEPOSIT, WITHDRAWAL, TRANSFER_IN ou TRANSFER_OUT
 * @param amountCents montant de l'opération, en centimes
 */
public record Transaction(String type, long amountCents) {
}
