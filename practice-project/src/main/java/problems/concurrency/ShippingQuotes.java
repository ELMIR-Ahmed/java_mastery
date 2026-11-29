package problems.concurrency;

import java.time.Duration;
import java.util.List;
import java.util.OptionalLong;
import java.util.concurrent.Callable;
import java.util.concurrent.CancellationException;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

/**
 * Interroge plusieurs transporteurs EN PARALLÈLE et garde le devis le moins cher.
 */
public final class ShippingQuotes {

    private ShippingQuotes() {
        // classe utilitaire : pas d'instance
    }

    /**
     * Lance tous les appels en parallèle sur un pool de « threads » threads.
     * - Un transporteur qui échoue (exception) est ignoré.
     * - Un transporteur qui ne répond pas avant le délai « timeout » est ignoré (et sa tâche annulée).
     * - Le pool est toujours arrêté avant de rendre la main.
     *
     * @param carriers appels aux transporteurs ; chacun renvoie un prix en centimes
     * @return le prix le plus bas parmi les réponses obtenues, ou vide si aucune
     * @throws IllegalArgumentException si threads est inférieur à 1
     * @throws InterruptedException si le thread appelant est interrompu pendant l'attente
     */
    public static OptionalLong cheapest(List<Callable<Long>> carriers, int threads, Duration timeout) throws InterruptedException {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) throws InterruptedException {
        List<Callable<Long>> carriers = List.of(
                () -> { Thread.sleep(100); return 4_900L; },
                () -> { Thread.sleep(150); return 3_900L; },
                () -> { throw new IllegalStateException("API indisponible"); },
                () -> { Thread.sleep(5_000); return 100L; });
        long start = System.nanoTime();
        OptionalLong best = cheapest(carriers, 4, Duration.ofMillis(800));
        long elapsedMs = (System.nanoTime() - start) / 1_000_000;
        System.out.println(best.getAsLong());
        System.out.println(elapsedMs < 2_000 ? "rapide" : "trop lent");
        System.out.println(cheapest(List.of(), 2, Duration.ofSeconds(1)).isPresent());
    }
}
