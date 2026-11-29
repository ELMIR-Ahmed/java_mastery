package problems.jvm;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P25 — Tampon circulaire sans fuite mémoire")
class RecentEventsTest {

    @Test
    @DisplayName("Avant d'être plein, garde tous les événements dans l'ordre")
    void beforeFull() {
        RecentEvents<String> events = new RecentEvents<>(3);
        assertEquals(List.of(), events.snapshot());
        events.add("a");
        events.add("b");
        assertEquals(List.of("a", "b"), events.snapshot());
        assertEquals(2, events.size());
        assertEquals(3, events.capacity());
    }

    @Test
    @DisplayName("Une fois plein, le plus ancien est remplacé")
    void overwritesOldest() {
        RecentEvents<String> events = new RecentEvents<>(3);
        for (String e : List.of("a", "b", "c", "d", "e")) {
            events.add(e);
        }
        assertEquals(List.of("c", "d", "e"), events.snapshot());
        assertEquals(3, events.size());
        assertEquals(5, events.totalReceived());
    }

    @Test
    @DisplayName("Capacité 1")
    void capacityOne() {
        RecentEvents<Integer> events = new RecentEvents<>(1);
        events.add(1);
        events.add(2);
        assertEquals(List.of(2), events.snapshot());
    }

    @Test
    @DisplayName("La taille reste bornée après un million d'ajouts")
    void staysBounded() {
        RecentEvents<Integer> events = new RecentEvents<>(100);
        for (int i = 0; i < 1_000_000; i++) {
            events.add(i);
        }
        assertEquals(100, events.size());
        assertEquals(1_000_000, events.totalReceived());
        assertEquals(999_900, events.snapshot().get(0));
        assertEquals(999_999, events.snapshot().get(99));
    }

    @Test
    @DisplayName("snapshot renvoie une copie indépendante")
    void snapshotIsACopy() {
        RecentEvents<String> events = new RecentEvents<>(2);
        events.add("a");
        List<String> snapshot = events.snapshot();
        events.add("b");
        assertEquals(List.of("a"), snapshot);
    }

    @Test
    @DisplayName("Capacité invalide ou événement null refusés")
    void rejectsInvalid() {
        assertThrows(IllegalArgumentException.class, () -> new RecentEvents<String>(0));
        RecentEvents<String> events = new RecentEvents<>(2);
        assertThrows(IllegalArgumentException.class, () -> events.add(null));
    }
}
