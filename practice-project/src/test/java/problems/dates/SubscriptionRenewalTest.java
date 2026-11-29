package problems.dates;

import java.time.LocalDate;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P09 — Renouvellement d'abonnement")
class SubscriptionRenewalTest {

    private static LocalDate d(int year, int month, int day) {
        return LocalDate.of(year, month, day);
    }

    @Test
    @DisplayName("Abonnement mensuel classique")
    void monthly() {
        assertEquals(d(2026, 5, 10), SubscriptionRenewal.nextRenewal(d(2026, 1, 10), 1, d(2026, 4, 20)));
    }

    @Test
    @DisplayName("Le jour même d'une échéance, on renvoie la suivante")
    void strictlyAfterToday() {
        assertEquals(d(2026, 6, 10), SubscriptionRenewal.nextRenewal(d(2026, 1, 10), 1, d(2026, 5, 10)));
    }

    @Test
    @DisplayName("Pas de dérive de fin de mois : 31 janvier, 28 février, puis 31 mars")
    void noEndOfMonthDrift() {
        LocalDate start = d(2026, 1, 31);
        assertEquals(d(2026, 2, 28), SubscriptionRenewal.nextRenewal(start, 1, d(2026, 2, 1)));
        assertEquals(d(2026, 3, 31), SubscriptionRenewal.nextRenewal(start, 1, d(2026, 2, 28)));
        assertEquals(d(2026, 4, 30), SubscriptionRenewal.nextRenewal(start, 1, d(2026, 3, 31)));
    }

    @Test
    @DisplayName("Année bissextile")
    void leapYear() {
        assertEquals(d(2028, 2, 29), SubscriptionRenewal.nextRenewal(d(2028, 1, 31), 1, d(2028, 2, 10)));
    }

    @Test
    @DisplayName("Périodes trimestrielles et annuelles")
    void otherPeriods() {
        assertEquals(d(2027, 11, 15), SubscriptionRenewal.nextRenewal(d(2025, 11, 15), 12, d(2026, 11, 29)));
        assertEquals(d(2026, 10, 1), SubscriptionRenewal.nextRenewal(d(2026, 1, 1), 3, d(2026, 7, 1)));
    }

    @Test
    @DisplayName("Avant la date de début : première échéance")
    void beforeStart() {
        assertEquals(d(2026, 6, 1), SubscriptionRenewal.nextRenewal(d(2026, 3, 1), 3, d(2026, 1, 10)));
    }

    @Test
    @DisplayName("Abonnement très ancien : réponse correcte et rapide")
    void longRunningSubscription() {
        assertEquals(d(2026, 12, 15), SubscriptionRenewal.nextRenewal(d(2001, 1, 15), 1, d(2026, 11, 29)));
    }

    @Test
    @DisplayName("Paramètres invalides refusés")
    void rejectsInvalidArguments() {
        assertThrows(IllegalArgumentException.class, () -> SubscriptionRenewal.nextRenewal(d(2026, 1, 1), 0, d(2026, 2, 1)));
        assertThrows(NullPointerException.class, () -> SubscriptionRenewal.nextRenewal(null, 1, d(2026, 2, 1)));
        assertThrows(NullPointerException.class, () -> SubscriptionRenewal.nextRenewal(d(2026, 1, 1), 1, null));
    }
}
