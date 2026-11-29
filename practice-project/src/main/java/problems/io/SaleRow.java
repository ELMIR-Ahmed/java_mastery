package problems.io;

/**
 * Une ligne à exporter. Fichier fourni : ne le modifiez pas.
 *
 * @param orderId identifiant de la commande
 * @param customer nom du client
 * @param amountCents montant en centimes
 */
public record SaleRow(String orderId, String customer, long amountCents) {
}
