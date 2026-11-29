package problems.modern;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P15 — Objet valeur Money")
class MoneyTest {

    @Test
    @DisplayName("La devise est normalisée en majuscules")
    void normalizesCurrency() {
        assertEquals("MAD", new Money(100, "mad").currency());
        assertEquals("EUR", new Money(100, " eur ").currency());
    }

    @Test
    @DisplayName("Devise invalide refusée")
    void rejectsInvalidCurrency() {
        assertThrows(IllegalArgumentException.class, () -> new Money(100, null));
        assertThrows(IllegalArgumentException.class, () -> new Money(100, "EU"));
        assertThrows(IllegalArgumentException.class, () -> new Money(100, "EURO"));
        assertThrows(IllegalArgumentException.class, () -> new Money(100, "E1R"));
    }

    @Test
    @DisplayName("of convertit un texte en centimes")
    void parsesAmounts() {
        assertEquals(new Money(1_999, "MAD"), Money.of("19.99", "MAD"));
        assertEquals(new Money(25_000, "MAD"), Money.of("250", "MAD"));
        assertEquals(new Money(150, "MAD"), Money.of("1.5", "MAD"));
        assertEquals(new Money(-550, "EUR"), Money.of("-5.50", "eur"));
    }

    @Test
    @DisplayName("of refuse plus de deux décimales et les textes invalides")
    void rejectsInvalidAmounts() {
        assertThrows(IllegalArgumentException.class, () -> Money.of("19.999", "MAD"));
        assertThrows(IllegalArgumentException.class, () -> Money.of("dix", "MAD"));
        assertThrows(IllegalArgumentException.class, () -> Money.of(null, "MAD"));
    }

    @Test
    @DisplayName("plus, minus et times renvoient de nouveaux montants")
    void arithmetic() {
        Money price = Money.of("19.99", "MAD");
        assertEquals(Money.of("64.97", "MAD"), price.times(3).plus(Money.of("5", "MAD")));
        assertEquals(Money.of("-5.50", "EUR"), Money.of("10", "EUR").minus(Money.of("15.50", "EUR")));
        assertEquals(new Money(1_999, "MAD"), price);
    }

    @Test
    @DisplayName("Opérations entre devises différentes refusées")
    void rejectsCurrencyMismatch() {
        assertThrows(IllegalArgumentException.class, () -> Money.of("1", "MAD").plus(Money.of("1", "EUR")));
        assertThrows(IllegalArgumentException.class, () -> Money.of("1", "MAD").minus(Money.of("1", "EUR")));
    }

    @Test
    @DisplayName("Un débordement est signalé")
    void detectsOverflow() {
        assertThrows(ArithmeticException.class, () -> new Money(Long.MAX_VALUE, "MAD").plus(new Money(1, "MAD")));
    }

    @Test
    @DisplayName("isNegative, equals et toString")
    void valueSemantics() {
        assertTrue(Money.of("-0.01", "MAD").isNegative());
        assertFalse(Money.of("0", "MAD").isNegative());
        assertNotEquals(Money.of("1", "MAD"), Money.of("1", "EUR"));
        assertEquals("19.99 MAD", Money.of("19.99", "mad").toString());
        assertEquals("250.00 MAD", Money.of("250", "MAD").toString());
        assertEquals("-5.50 EUR", Money.of("-5.5", "EUR").toString());
        assertEquals("0.05 MAD", new Money(5, "MAD").toString());
    }
}
