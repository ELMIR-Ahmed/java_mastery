package problems.strings;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P07 — Masquer un numéro de carte")
class CardMaskerTest {

    @Test
    @DisplayName("Seuls les 4 derniers chiffres restent visibles")
    void masksAllButLastFour() {
        assertEquals("************7890", CardMasker.mask("4970101234567890"));
    }

    @Test
    @DisplayName("Les espaces et les tirets restent à leur place")
    void keepsSeparators() {
        assertEquals("**** **** **** 7890", CardMasker.mask("4970 1012 3456 7890"));
        assertEquals("****-****-****-0004", CardMasker.mask("5500-0000-0000-0004"));
    }

    @Test
    @DisplayName("Les 4 derniers chiffres peuvent être séparés")
    void lastFourAcrossSeparator() {
        assertEquals("*** 45-67", CardMasker.mask("123 45-67"));
    }

    @Test
    @DisplayName("Exactement 4 chiffres : rien n'est masqué")
    void exactlyFourDigits() {
        assertEquals("1234", CardMasker.mask("1234"));
    }

    @Test
    @DisplayName("Moins de 4 chiffres ou null : refusé")
    void rejectsInvalid() {
        assertThrows(IllegalArgumentException.class, () -> CardMasker.mask("123"));
        assertThrows(IllegalArgumentException.class, () -> CardMasker.mask("ab-cd"));
        assertThrows(IllegalArgumentException.class, () -> CardMasker.mask(null));
    }
}
