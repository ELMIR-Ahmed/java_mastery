package problems.collections;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P19 — Cache LRU générique")
class LruCacheTest {

    @Test
    @DisplayName("Lecture d'une clé présente ou absente")
    void getsValues() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("a", 1);
        assertEquals(Optional.of(1), cache.get("a"));
        assertEquals(Optional.empty(), cache.get("z"));
    }

    @Test
    @DisplayName("La clé la moins récemment utilisée est évincée")
    void evictsLeastRecentlyUsed() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("a", 1);
        cache.put("b", 2);
        cache.put("c", 3);
        assertEquals(List.of("b", "c"), cache.keys());
        assertEquals(Optional.empty(), cache.get("a"));
    }

    @Test
    @DisplayName("get rafraîchit la clé")
    void getRefreshes() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("a", 1);
        cache.put("b", 2);
        cache.get("a");
        cache.put("c", 3);
        assertEquals(List.of("a", "c"), cache.keys());
    }

    @Test
    @DisplayName("put sur une clé existante remplace la valeur sans éviction")
    void putExistingKey() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("a", 1);
        cache.put("b", 2);
        cache.put("a", 10);
        assertEquals(2, cache.size());
        assertEquals(List.of("b", "a"), cache.keys());
        assertEquals(Optional.of(10), cache.get("a"));
    }

    @Test
    @DisplayName("Capacité 1")
    void capacityOne() {
        LruCache<Integer, String> cache = new LruCache<>(1);
        cache.put(1, "un");
        cache.put(2, "deux");
        assertEquals(List.of(2), cache.keys());
        assertEquals(1, cache.size());
    }

    @Test
    @DisplayName("keys() ne permet pas de modifier le cache")
    void keysIsACopy() {
        LruCache<String, Integer> cache = new LruCache<>(3);
        cache.put("a", 1);
        try {
            cache.keys().clear();
        } catch (UnsupportedOperationException ignored) {
            // une liste non modifiable est aussi acceptée
        }
        assertEquals(1, cache.size());
    }

    @Test
    @DisplayName("Capacité nulle ou négative refusée")
    void rejectsInvalidCapacity() {
        assertThrows(IllegalArgumentException.class, () -> new LruCache<String, String>(0));
        assertThrows(IllegalArgumentException.class, () -> new LruCache<String, String>(-1));
    }
}
