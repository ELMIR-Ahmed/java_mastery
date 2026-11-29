package problems.concurrency;

import java.time.Duration;
import java.util.List;
import java.util.OptionalLong;
import java.util.concurrent.Callable;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P27 — Devis de transporteurs en parallèle")
class ShippingQuotesTest {

    private static Callable<Long> quote(long price, long delayMs) {
        return () -> {
            Thread.sleep(delayMs);
            return price;
        };
    }

    @Test
    @DisplayName("Renvoie le prix le plus bas")
    void cheapest() throws InterruptedException {
        OptionalLong best = ShippingQuotes.cheapest(List.of(quote(4_900, 10), quote(3_900, 10), quote(5_500, 10)), 3, Duration.ofSeconds(2));
        assertEquals(OptionalLong.of(3_900), best);
    }

    @Test
    @DisplayName("Les appels s'exécutent en parallèle")
    void runsInParallel() throws InterruptedException {
        List<Callable<Long>> carriers = List.of(quote(1, 400), quote(2, 400), quote(3, 400), quote(4, 400));
        long start = System.nanoTime();
        ShippingQuotes.cheapest(carriers, 4, Duration.ofSeconds(3));
        long elapsedMs = (System.nanoTime() - start) / 1_000_000;
        assertTrue(elapsedMs < 1_200, "4 appels de 400 ms en parallèle devraient prendre moins de 1,2 s, mesuré : " + elapsedMs + " ms");
    }

    @Test
    @DisplayName("Les transporteurs en erreur sont ignorés")
    void ignoresFailures() throws InterruptedException {
        Callable<Long> broken = () -> { throw new IllegalStateException("API indisponible"); };
        assertEquals(OptionalLong.of(7_000), ShippingQuotes.cheapest(List.of(broken, quote(7_000, 10)), 2, Duration.ofSeconds(2)));
    }

    @Test
    @DisplayName("Les transporteurs trop lents sont ignorés et ne bloquent pas le résultat")
    void ignoresSlowCarriers() throws InterruptedException {
        long start = System.nanoTime();
        OptionalLong best = ShippingQuotes.cheapest(List.of(quote(100, 10_000), quote(6_000, 20)), 2, Duration.ofMillis(500));
        long elapsedMs = (System.nanoTime() - start) / 1_000_000;
        assertEquals(OptionalLong.of(6_000), best);
        assertTrue(elapsedMs < 3_000, "le délai doit être respecté, mesuré : " + elapsedMs + " ms");
    }

    @Test
    @DisplayName("Aucune réponse : résultat vide")
    void noAnswer() throws InterruptedException {
        Callable<Long> broken = () -> { throw new IllegalStateException(); };
        assertEquals(OptionalLong.empty(), ShippingQuotes.cheapest(List.of(broken), 1, Duration.ofSeconds(1)));
        assertEquals(OptionalLong.empty(), ShippingQuotes.cheapest(List.of(), 1, Duration.ofSeconds(1)));
    }

    @Test
    @DisplayName("Nombre de threads invalide refusé")
    void rejectsInvalidThreads() {
        assertThrows(IllegalArgumentException.class, () -> ShippingQuotes.cheapest(List.of(quote(1, 1)), 0, Duration.ofSeconds(1)));
    }
}
