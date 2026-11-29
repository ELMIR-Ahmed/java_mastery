package problems.dates;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Objects;

/**
 * Calcule les dates de renouvellement d'un abonnement (SaaS, forfait mobile, assurance…).
 */
public final class SubscriptionRenewal {

    private SubscriptionRenewal() {
        // classe utilitaire : pas d'instance
    }

    /**
     * Les renouvellements ont lieu à start + k × periodMonths mois, pour k = 1, 2, 3…
     * Chaque date est calculée à partir de la date de début, et non de la précédente.
     *
     * @param start date de début de l'abonnement
     * @param periodMonths durée d'une période, en mois (strictement positive)
     * @param today date du jour
     * @return la première date de renouvellement strictement postérieure à today
     * @throws IllegalArgumentException si periodMonths n'est pas strictement positif
     * @throws NullPointerException si start ou today vaut null
     */
    public static LocalDate nextRenewal(LocalDate start, int periodMonths, LocalDate today) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        LocalDate start = LocalDate.of(2026, 1, 31);
        System.out.println(nextRenewal(start, 1, LocalDate.of(2026, 2, 27)));
        System.out.println(nextRenewal(start, 1, LocalDate.of(2026, 2, 28)));
        System.out.println(nextRenewal(LocalDate.of(2025, 11, 15), 12, LocalDate.of(2026, 11, 29)));
        System.out.println(nextRenewal(LocalDate.of(2026, 3, 1), 3, LocalDate.of(2026, 1, 10)));
    }
}
