package problems.basics;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P03 — Expiration d'un jeton de session")
class SessionExpiryTest {

    private static final long DAY = 86_400_000L;

    @Test
    @DisplayName("Une journée vaut 86 400 000 ms")
    void oneDay() {
        assertEquals(DAY, SessionExpiry.expiresAt(0, 1));
    }

    @Test
    @DisplayName("Pas de débordement à partir de 25 jours")
    void noOverflowForLongDurations() {
        assertEquals(30 * DAY, SessionExpiry.expiresAt(0, 30));
        assertEquals(1_764_000_000_000L + 365 * DAY, SessionExpiry.expiresAt(1_764_000_000_000L, 365));
        assertEquals(Integer.MAX_VALUE * DAY, SessionExpiry.expiresAt(0, Integer.MAX_VALUE));
    }

    @Test
    @DisplayName("Un résultat trop grand pour un long lève une ArithmeticException")
    void detectsLongOverflow() {
        assertThrows(ArithmeticException.class, () -> SessionExpiry.expiresAt(Long.MAX_VALUE - 10, 1));
    }

    @Test
    @DisplayName("Une durée nulle ou négative est refusée")
    void rejectsInvalidDuration() {
        assertThrows(IllegalArgumentException.class, () -> SessionExpiry.expiresAt(0, 0));
        assertThrows(IllegalArgumentException.class, () -> SessionExpiry.expiresAt(0, -7));
    }

    @Test
    @DisplayName("Le jeton est expiré à partir de l'instant d'expiration inclus")
    void expirationIsInclusive() {
        assertFalse(SessionExpiry.isExpired(1_000, 999));
        assertTrue(SessionExpiry.isExpired(1_000, 1_000));
        assertTrue(SessionExpiry.isExpired(1_000, 5_000));
    }
}
