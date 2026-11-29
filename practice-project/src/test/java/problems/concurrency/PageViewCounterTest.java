package problems.concurrency;

import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P26 — Compteur de vues thread-safe")
class PageViewCounterTest {

    @Test
    @DisplayName("Comptage simple, sur un seul thread")
    void singleThread() {
        PageViewCounter counter = new PageViewCounter();
        counter.recordView("/accueil");
        counter.recordView("/accueil");
        counter.recordView("/panier");
        assertEquals(2, counter.views("/accueil"));
        assertEquals(1, counter.views("/panier"));
        assertEquals(0, counter.views("/jamais-vue"));
        assertEquals(3, counter.totalViews());
    }

    @Test
    @DisplayName("Aucune vue perdue avec 16 threads qui démarrent en même temps")
    void noLostUpdates() throws InterruptedException {
        PageViewCounter counter = new PageViewCounter();
        int threads = 16;
        int perThread = 20_000;
        CountDownLatch start = new CountDownLatch(1);
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        for (int t = 0; t < threads; t++) {
            int id = t;
            pool.submit(() -> {
                start.await();
                for (int i = 0; i < perThread; i++) {
                    counter.recordView(i % 2 == 0 ? "/accueil" : "/produit/" + (id % 4));
                }
                return null;
            });
        }
        start.countDown();
        pool.shutdown();
        assertTrue(pool.awaitTermination(30, TimeUnit.SECONDS));
        assertEquals((long) threads * perThread, counter.totalViews());
        assertEquals((long) threads * perThread / 2, counter.views("/accueil"));
    }

    @Test
    @DisplayName("Pages les plus vues, avec départage alphabétique")
    void topPages() {
        PageViewCounter counter = new PageViewCounter();
        for (String page : List.of("/b", "/a", "/c", "/c", "/b", "/c")) {
            counter.recordView(page);
        }
        assertEquals(List.of("/c", "/b"), counter.topPages(2));
        counter.recordView("/a");
        assertEquals(List.of("/c", "/a", "/b"), counter.topPages(5));
    }

    @Test
    @DisplayName("Page null ou vide refusée")
    void rejectsInvalid() {
        PageViewCounter counter = new PageViewCounter();
        assertThrows(IllegalArgumentException.class, () -> counter.recordView(null));
        assertThrows(IllegalArgumentException.class, () -> counter.recordView(" "));
    }
}
