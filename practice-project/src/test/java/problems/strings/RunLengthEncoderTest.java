package problems.strings;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P06 — Compression RLE")
class RunLengthEncoderTest {

    @Test
    @DisplayName("Encodage de suites simples")
    void encodesRuns() {
        assertEquals("3A2B1C", RunLengthEncoder.encode("AAABBC"));
        assertEquals("1A1B1C", RunLengthEncoder.encode("ABC"));
        assertEquals("2A1B2A", RunLengthEncoder.encode("AABAA"));
    }

    @Test
    @DisplayName("Encodage d'une suite de plus de 9 caractères")
    void encodesLongRuns() {
        assertEquals("12W1B", RunLengthEncoder.encode("WWWWWWWWWWWWB"));
    }

    @Test
    @DisplayName("Chaîne vide")
    void encodesEmpty() {
        assertEquals("", RunLengthEncoder.encode(""));
        assertEquals("", RunLengthEncoder.decode(""));
    }

    @Test
    @DisplayName("Décodage, y compris avec des nombres à plusieurs chiffres")
    void decodes() {
        assertEquals("AAABBC", RunLengthEncoder.decode("3A2B1C"));
        assertEquals("WWWWWWWWWWWWB", RunLengthEncoder.decode("12W1B"));
    }

    @Test
    @DisplayName("decode(encode(x)) redonne x")
    void roundTrip() {
        String text = "aaaaabbbbbbbbbbbbbbbbbbbbccd  e";
        assertEquals(text, RunLengthEncoder.decode(RunLengthEncoder.encode(text)));
    }

    @Test
    @DisplayName("Entrées invalides refusées")
    void rejectsInvalidInput() {
        assertThrows(IllegalArgumentException.class, () -> RunLengthEncoder.encode(null));
        assertThrows(IllegalArgumentException.class, () -> RunLengthEncoder.encode("AB1"));
        assertThrows(IllegalArgumentException.class, () -> RunLengthEncoder.decode(null));
        assertThrows(IllegalArgumentException.class, () -> RunLengthEncoder.decode("A"));
        assertThrows(IllegalArgumentException.class, () -> RunLengthEncoder.decode("3"));
        assertThrows(IllegalArgumentException.class, () -> RunLengthEncoder.decode("0A"));
    }
}
