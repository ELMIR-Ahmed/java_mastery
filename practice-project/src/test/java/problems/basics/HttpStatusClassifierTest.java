package problems.basics;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P01 — Classer les codes HTTP")
class HttpStatusClassifierTest {

    @Test
    @DisplayName("Les codes courants sont bien classés")
    void classifiesCommonCodes() {
        assertEquals("SUCCESS", HttpStatusClassifier.classify(200));
        assertEquals("SUCCESS", HttpStatusClassifier.classify(201));
        assertEquals("REDIRECTION", HttpStatusClassifier.classify(301));
        assertEquals("CLIENT_ERROR", HttpStatusClassifier.classify(404));
        assertEquals("SERVER_ERROR", HttpStatusClassifier.classify(503));
    }

    @Test
    @DisplayName("Les bornes de chaque catégorie sont incluses")
    void handlesBoundaries() {
        assertEquals("INFORMATIONAL", HttpStatusClassifier.classify(100));
        assertEquals("INFORMATIONAL", HttpStatusClassifier.classify(199));
        assertEquals("SUCCESS", HttpStatusClassifier.classify(299));
        assertEquals("REDIRECTION", HttpStatusClassifier.classify(399));
        assertEquals("CLIENT_ERROR", HttpStatusClassifier.classify(400));
        assertEquals("CLIENT_ERROR", HttpStatusClassifier.classify(499));
        assertEquals("SERVER_ERROR", HttpStatusClassifier.classify(500));
        assertEquals("SERVER_ERROR", HttpStatusClassifier.classify(599));
    }

    @Test
    @DisplayName("Un code hors de [100, 599] est refusé")
    void rejectsInvalidCodes() {
        assertThrows(IllegalArgumentException.class, () -> HttpStatusClassifier.classify(99));
        assertThrows(IllegalArgumentException.class, () -> HttpStatusClassifier.classify(600));
        assertThrows(IllegalArgumentException.class, () -> HttpStatusClassifier.classify(0));
        assertThrows(IllegalArgumentException.class, () -> HttpStatusClassifier.classify(-404));
    }
}
