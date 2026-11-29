package problems.oop.payments;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P11 — Frais des moyens de paiement")
class PaymentFeesTest {

    private final PaymentMethod card = new CardPayment();
    private final PaymentMethod transfer = new BankTransfer();
    private final PaymentMethod wallet = new MobileWallet();

    @Test
    @DisplayName("Carte : 1,5 % arrondi au plus proche, minimum 25 centimes")
    void cardFees() {
        assertEquals(75, card.feeCents(5_000));
        assertEquals(750, card.feeCents(50_000));
        assertEquals(25, card.feeCents(1_000));
        assertEquals(25, card.feeCents(1));
        assertEquals(30, card.feeCents(2_000));
        assertEquals(30, card.feeCents(2_030));   // 30,45 centimes -> 30
    }

    @Test
    @DisplayName("Carte : un demi-centime est arrondi au-dessus")
    void cardRoundsHalfUp() {
        assertEquals(31, card.feeCents(2_034));   // 30,51 centimes -> 31
        assertEquals(30, card.feeCents(2_033));   // 30,495 centimes -> 30
        assertEquals(32, card.feeCents(2_100));   // 31,5 centimes -> 32 (demi-centime arrondi au-dessus)
    }

    @Test
    @DisplayName("Virement : 150 centimes sous 10 000, gratuit au-delà")
    void transferFees() {
        assertEquals(150, transfer.feeCents(9_999));
        assertEquals(0, transfer.feeCents(10_000));
        assertEquals(0, transfer.feeCents(1_000_000));
    }

    @Test
    @DisplayName("Portefeuille : 2 % arrondi à l'inférieur, plafonné à 500")
    void walletFees() {
        assertEquals(20, wallet.feeCents(1_000));
        assertEquals(19, wallet.feeCents(999));
        assertEquals(500, wallet.feeCents(25_000));
        assertEquals(500, wallet.feeCents(10_000_000));
    }

    @Test
    @DisplayName("Libellés affichés au client")
    void labels() {
        assertEquals("Carte bancaire", card.label());
        assertEquals("Virement", transfer.label());
        assertEquals("Portefeuille mobile", wallet.label());
    }

    @Test
    @DisplayName("Le moins cher est choisi")
    void cheapest() {
        List<PaymentMethod> methods = List.of(card, transfer, wallet);
        assertSame(wallet, FeeCalculator.cheapest(methods, 1_000));
        assertSame(card, FeeCalculator.cheapest(methods, 5_000));
        assertSame(transfer, FeeCalculator.cheapest(methods, 50_000));
    }

    @Test
    @DisplayName("En cas d'égalité, le premier de la liste gagne")
    void tieKeepsFirst() {
        PaymentMethod free1 = new BankTransfer();
        PaymentMethod free2 = new BankTransfer();
        assertSame(free1, FeeCalculator.cheapest(List.of(free1, free2), 20_000));
        assertSame(free2, FeeCalculator.cheapest(List.of(free2, free1), 20_000));
    }

    @Test
    @DisplayName("Fonctionne avec n'importe quelle implémentation de PaymentMethod")
    void worksWithAnyImplementation() {
        PaymentMethod voucher = new PaymentMethod() {
            @Override public String label() { return "Bon d'achat"; }
            @Override public long feeCents(long amountCents) { return 1; }
        };
        assertSame(voucher, FeeCalculator.cheapest(List.of(card, voucher), 5_000));
    }

    @Test
    @DisplayName("Liste vide ou nulle, montant invalide : refusé")
    void rejectsInvalidArguments() {
        assertThrows(IllegalArgumentException.class, () -> FeeCalculator.cheapest(List.of(), 1_000));
        assertThrows(IllegalArgumentException.class, () -> FeeCalculator.cheapest(null, 1_000));
        assertThrows(IllegalArgumentException.class, () -> FeeCalculator.cheapest(List.of(card), 0));
    }
}
