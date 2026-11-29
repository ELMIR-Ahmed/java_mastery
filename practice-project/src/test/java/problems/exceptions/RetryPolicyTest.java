package problems.exceptions;

import java.io.IOException;
import java.util.concurrent.atomic.AtomicInteger;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P24 — Nouvelles tentatives et exceptions supprimées")
class RetryPolicyTest {

    @Test
    @DisplayName("Un succès immédiat n'appelle l'action qu'une fois")
    void immediateSuccess() {
        AtomicInteger calls = new AtomicInteger();
        assertEquals("OK", RetryPolicy.retry(() -> { calls.incrementAndGet(); return "OK"; }, 3));
        assertEquals(1, calls.get());
    }

    @Test
    @DisplayName("Réessaie après des exceptions checked et unchecked")
    void retriesUntilSuccess() {
        AtomicInteger calls = new AtomicInteger();
        Integer result = RetryPolicy.retry(() -> {
            int n = calls.incrementAndGet();
            if (n == 1) throw new IOException("délai dépassé");
            if (n == 2) throw new IllegalStateException("503");
            return 42;
        }, 5);
        assertEquals(42, result);
        assertEquals(3, calls.get());
    }

    @Test
    @DisplayName("Après le dernier échec : message, cause et exceptions supprimées")
    void exhausted() {
        AtomicInteger calls = new AtomicInteger();
        RetryExhaustedException e = assertThrows(RetryExhaustedException.class,
                () -> RetryPolicy.retry(() -> { throw new IOException("échec " + calls.incrementAndGet()); }, 3));
        assertEquals("Échec après 3 tentatives", e.getMessage());
        assertEquals("échec 3", e.getCause().getMessage());
        assertEquals(2, e.getSuppressed().length);
        assertEquals("échec 1", e.getSuppressed()[0].getMessage());
        assertEquals("échec 2", e.getSuppressed()[1].getMessage());
        assertEquals(3, calls.get());
    }

    @Test
    @DisplayName("Une seule tentative : pas d'exception supprimée")
    void singleAttempt() {
        IOException failure = new IOException("panne");
        RetryExhaustedException e = assertThrows(RetryExhaustedException.class,
                () -> RetryPolicy.retry(() -> { throw failure; }, 1));
        assertSame(failure, e.getCause());
        assertEquals(0, e.getSuppressed().length);
    }

    @Test
    @DisplayName("Les Error ne sont jamais attrapées")
    void doesNotCatchErrors() {
        AtomicInteger calls = new AtomicInteger();
        assertThrows(StackOverflowError.class,
                () -> RetryPolicy.retry(() -> { calls.incrementAndGet(); throw new StackOverflowError(); }, 3));
        assertEquals(1, calls.get());
    }

    @Test
    @DisplayName("Paramètres invalides refusés")
    void rejectsInvalid() {
        assertThrows(IllegalArgumentException.class, () -> RetryPolicy.retry(() -> "x", 0));
        assertThrows(IllegalArgumentException.class, () -> RetryPolicy.retry(null, 3));
    }
}
