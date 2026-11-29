package problems.references;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P10 — Remise sur facture sans effet de bord")
class DiscountServiceTest {

    private Invoice original;

    @BeforeEach
    void createInvoice() {
        original = new Invoice("FAC-2026-118", List.of(
                new InvoiceLine("Clavier mécanique", 2, 4_990),
                new InvoiceLine("Souris sans fil", 1, 2_500)));
    }

    @Test
    @DisplayName("Les prix unitaires sont remisés (division entière)")
    void appliesDiscount() {
        Invoice discounted = DiscountService.applyDiscount(original, 10);
        assertEquals(4_491, discounted.getLines().get(0).getUnitPriceCents());
        assertEquals(2_250, discounted.getLines().get(1).getUnitPriceCents());
        assertEquals(11_232, discounted.totalCents());
    }

    @Test
    @DisplayName("Le numéro, les produits et les quantités sont conservés")
    void keepsOtherData() {
        Invoice discounted = DiscountService.applyDiscount(original, 25);
        assertEquals("FAC-2026-118", discounted.getNumber());
        assertEquals(2, discounted.getLines().size());
        assertEquals("Clavier mécanique", discounted.getLines().get(0).getProduct());
        assertEquals(2, discounted.getLines().get(0).getQuantity());
    }

    @Test
    @DisplayName("La facture d'origine n'est pas modifiée")
    void doesNotModifyOriginal() {
        DiscountService.applyDiscount(original, 50);
        assertEquals(4_990, original.getLines().get(0).getUnitPriceCents());
        assertEquals(12_480, original.totalCents());
    }

    @Test
    @DisplayName("Aucune ligne n'est partagée entre les deux factures")
    void sharesNoLine() {
        Invoice discounted = DiscountService.applyDiscount(original, 10);
        assertNotSame(original, discounted);
        assertNotSame(original.getLines(), discounted.getLines());
        for (int i = 0; i < original.getLines().size(); i++) {
            assertNotSame(original.getLines().get(i), discounted.getLines().get(i));
        }
        discounted.getLines().get(0).setUnitPriceCents(0);
        assertEquals(12_480, original.totalCents());
    }

    @Test
    @DisplayName("0 % et 100 % sont valides")
    void boundaries() {
        assertEquals(12_480, DiscountService.applyDiscount(original, 0).totalCents());
        assertEquals(0, DiscountService.applyDiscount(original, 100).totalCents());
    }

    @Test
    @DisplayName("Facture null ou pourcentage hors limites : refusé")
    void rejectsInvalidArguments() {
        assertThrows(IllegalArgumentException.class, () -> DiscountService.applyDiscount(null, 10));
        assertThrows(IllegalArgumentException.class, () -> DiscountService.applyDiscount(original, -1));
        assertThrows(IllegalArgumentException.class, () -> DiscountService.applyDiscount(original, 101));
    }
}
