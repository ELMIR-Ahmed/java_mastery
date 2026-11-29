package problems.collections;

import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P18 — Endpoints les plus appelés")
class AccessLogAnalyzerTest {

    private static final List<String> LOG = List.of(
            "GET /api/orders 200",
            "POST /api/orders 201",
            "GET /api/orders 200",
            "GET /api/products 503",
            "GET /api/products 200",
            "GET /api/orders 500",
            "DELETE /api/cart 204");

    @Test
    @DisplayName("Les endpoints sont triés par nombre d'appels décroissant")
    void sortsByFrequency() {
        assertEquals(List.of("GET /api/orders", "GET /api/products"), AccessLogAnalyzer.topEndpoints(LOG, 2));
    }

    @Test
    @DisplayName("La méthode HTTP fait partie de l'endpoint")
    void methodIsPartOfKey() {
        List<String> all = AccessLogAnalyzer.topEndpoints(LOG, 10);
        assertEquals(4, all.size());
        assertTrue(all.contains("POST /api/orders"));
    }

    @Test
    @DisplayName("À égalité, ordre alphabétique")
    void tieBreaksAlphabetically() {
        List<String> log = List.of("GET /b 200", "GET /a 200", "GET /c 200", "GET /c 200");
        assertEquals(List.of("GET /c", "GET /a", "GET /b"), AccessLogAnalyzer.topEndpoints(log, 3));
    }

    @Test
    @DisplayName("n = 0 ou journal vide : liste vide")
    void emptyResults() {
        assertTrue(AccessLogAnalyzer.topEndpoints(LOG, 0).isEmpty());
        assertTrue(AccessLogAnalyzer.topEndpoints(List.of(), 5).isEmpty());
    }

    @Test
    @DisplayName("Paramètres invalides refusés")
    void rejectsInvalid() {
        assertThrows(IllegalArgumentException.class, () -> AccessLogAnalyzer.topEndpoints(null, 2));
        assertThrows(IllegalArgumentException.class, () -> AccessLogAnalyzer.topEndpoints(LOG, -1));
    }

    @Test
    @DisplayName("Taux d'erreurs serveur (5xx uniquement)")
    void serverErrorRate() {
        assertEquals(2.0 / 7, AccessLogAnalyzer.serverErrorRate(LOG), 1e-9);
        assertEquals(0.0, AccessLogAnalyzer.serverErrorRate(List.of()), 1e-9);
        assertEquals(0.0, AccessLogAnalyzer.serverErrorRate(List.of("GET /a 404", "GET /a 499")), 1e-9);
        assertEquals(0.5, AccessLogAnalyzer.serverErrorRate(List.of("GET /a 599", "GET /a 600")), 1e-9);
    }

    @Test
    @DisplayName("Fonctionne sur un gros journal")
    void handlesLargeLog() {
        List<String> big = new ArrayList<>();
        for (int i = 0; i < 200_000; i++) {
            big.add("GET /api/item/" + (i % 1_000) + " 200");
        }
        assertEquals(List.of("GET /api/item/0"), AccessLogAnalyzer.topEndpoints(big, 1));
    }
}
