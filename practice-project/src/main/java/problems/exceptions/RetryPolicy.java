package problems.exceptions;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Réessaie une opération instable, comme un appel à l'API d'un prestataire qui expire de temps en temps.
 */
public final class RetryPolicy {

    private RetryPolicy() {
        // classe utilitaire : pas d'instance
    }

    /**
     * Exécute action jusqu'à ce qu'elle réussisse, au plus maxAttempts fois.
     * Toute Exception provoque une nouvelle tentative (les Error ne sont jamais attrapées).
     * Si toutes les tentatives échouent, lève une RetryExhaustedException :
     * - message : "Échec après N tentatives" ;
     * - cause : l'exception de la DERNIÈRE tentative ;
     * - exceptions supprimées : celles des tentatives précédentes, dans l'ordre.
     *
     * @return le résultat de la première tentative réussie
     * @throws IllegalArgumentException si maxAttempts est inférieur à 1 ou action est null
     */
    public static <T> T retry(Callable<T> action, int maxAttempts) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        AtomicInteger calls = new AtomicInteger();
        String status = retry(() -> {
            if (calls.incrementAndGet() < 3) {
                throw new IOException("délai dépassé " + calls.get());
            }
            return "OK";
        }, 5);
        System.out.println(status + " après " + calls.get() + " appels");

        try {
            retry(() -> { throw new IOException("réseau coupé"); }, 3);
        } catch (RetryExhaustedException e) {
            System.out.println(e.getMessage());
            System.out.println(e.getCause().getMessage() + " " + e.getSuppressed().length);
        }
    }
}
