package problems.wrappers;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P17 — Paramètres de requête HTTP")
class RequestParamsTest {

    @Test
    @DisplayName("Numéro de page : valeur, espaces et valeurs par défaut")
    void parsesPage() {
        assertEquals(3, RequestParams.parsePage("3"));
        assertEquals(3, RequestParams.parsePage(" 3 "));
        assertEquals(1, RequestParams.parsePage(null));
        assertEquals(1, RequestParams.parsePage(""));
        assertEquals(1, RequestParams.parsePage("abc"));
        assertEquals(1, RequestParams.parsePage("0"));
        assertEquals(1, RequestParams.parsePage("-4"));
        assertEquals(1, RequestParams.parsePage("99999999999"));
    }

    @Test
    @DisplayName("Taille de page ramenée entre 1 et 100")
    void parsesSize() {
        assertEquals(50, RequestParams.parseSize("50"));
        assertEquals(20, RequestParams.parseSize(null));
        assertEquals(20, RequestParams.parseSize("vingt"));
        assertEquals(100, RequestParams.parseSize("500"));
        assertEquals(1, RequestParams.parseSize("0"));
    }

    @Test
    @DisplayName("Identifiant facultatif")
    void parsesOptionalId() {
        assertNull(RequestParams.parseOptionalId(null));
        assertNull(RequestParams.parseOptionalId("   "));
        assertEquals(42L, RequestParams.parseOptionalId(" 42 "));
        assertEquals(9_000_000_000L, RequestParams.parseOptionalId("9000000000"));
        assertThrows(IllegalArgumentException.class, () -> RequestParams.parseOptionalId("42a"));
    }

    @Test
    @DisplayName("Comparaison d'identifiants sans piège du cache ni NullPointerException")
    void comparesIds() {
        assertTrue(RequestParams.sameId(Long.valueOf(1000), Long.valueOf(1000)));
        assertTrue(RequestParams.sameId(null, null));
        assertFalse(RequestParams.sameId(null, 7L));
        assertFalse(RequestParams.sameId(7L, null));
        assertFalse(RequestParams.sameId(7L, 8L));
    }
}
