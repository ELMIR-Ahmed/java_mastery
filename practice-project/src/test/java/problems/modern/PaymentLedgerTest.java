package problems.modern;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import problems.modern.PaymentEvent.Authorized;
import problems.modern.PaymentEvent.Captured;
import problems.modern.PaymentEvent.Failed;
import problems.modern.PaymentEvent.Refunded;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P16 — Événements de paiement scellés")
class PaymentLedgerTest {

    @Test
    @DisplayName("Effet de chaque événement sur le chiffre d'affaires")
    void balanceImpact() {
        assertEquals(0, PaymentLedger.balanceImpact(new Authorized("P", 1_500)));
        assertEquals(1_500, PaymentLedger.balanceImpact(new Captured("P", 1_500)));
        assertEquals(-500, PaymentLedger.balanceImpact(new Refunded("P", 500, "retour")));
        assertEquals(0, PaymentLedger.balanceImpact(new Failed("P", "refus")));
    }

    @Test
    @DisplayName("Un événement null est refusé")
    void rejectsNull() {
        assertThrows(IllegalArgumentException.class, () -> PaymentLedger.balanceImpact(null));
    }

    @Test
    @DisplayName("Descriptions lisibles")
    void describes() {
        assertEquals("Autorisation de 1500 centimes", PaymentLedger.describe(new Authorized("P", 1_500)));
        assertEquals("Encaissement de 1500 centimes", PaymentLedger.describe(new Captured("P", 1_500)));
        assertEquals("Remboursement de 500 centimes (article défectueux)",
                PaymentLedger.describe(new Refunded("P", 500, "article défectueux")));
        assertEquals("Échec : carte expirée", PaymentLedger.describe(new Failed("P", "carte expirée")));
    }

    @Test
    @DisplayName("Les gros remboursements sont signalés, à partir de 100 001 centimes")
    void flagsLargeRefunds() {
        assertEquals("[CONTRÔLE] Remboursement de 100001 centimes (fraude)",
                PaymentLedger.describe(new Refunded("P", 100_001, "fraude")));
        assertEquals("Remboursement de 100000 centimes (fraude)",
                PaymentLedger.describe(new Refunded("P", 100_000, "fraude")));
    }

    @Test
    @DisplayName("Chiffre d'affaires net")
    void netRevenue() {
        List<PaymentEvent> events = List.of(
                new Authorized("P1", 1_500), new Captured("P1", 1_500),
                new Refunded("P1", 500, "retour"), new Failed("P2", "refus"), new Captured("P3", 2_000));
        assertEquals(3_000, PaymentLedger.netRevenue(events));
        assertEquals(0, PaymentLedger.netRevenue(List.of()));
    }
}
