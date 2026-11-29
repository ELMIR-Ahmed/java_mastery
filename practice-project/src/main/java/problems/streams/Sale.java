package problems.streams;

import java.time.LocalDate;

/**
 * Une ligne de vente. Fichier fourni : ne le modifiez pas.
 * Une commande (orderId) peut contenir plusieurs lignes de vente.
 */
public record Sale(String orderId, String customerId, String category, long amountCents, LocalDate date) {
}
