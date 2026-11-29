package problems.basics;

/**
 * Calcule la date d'expiration d'un jeton de session, en millisecondes depuis l'epoch Unix.
 */
public final class SessionExpiry {

    public static final long MILLIS_PER_DAY = 24L * 60 * 60 * 1000;

    private SessionExpiry() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param issuedAtMillis instant de création du jeton, en millisecondes
     * @param validityDays durée de validité en jours, strictement positive
     * @return l'instant d'expiration, en millisecondes
     * @throws IllegalArgumentException si validityDays n'est pas strictement positif
     * @throws ArithmeticException si le résultat dépasse la capacité d'un long
     */
    public static long expiresAt(long issuedAtMillis, int validityDays) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @param expiresAtMillis instant d'expiration
     * @param nowMillis instant courant
     * @return true si le jeton est expiré (l'instant d'expiration est atteint ou dépassé)
     */
    public static boolean isExpired(long expiresAtMillis, long nowMillis) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        System.out.println(expiresAt(0, 30));
        System.out.println(expiresAt(1_764_000_000_000L, 1));
        System.out.println(expiresAt(1_764_000_000_000L, 365));
        System.out.println(isExpired(1_000L, 999L));
        System.out.println(isExpired(1_000L, 1_000L));
    }
}
