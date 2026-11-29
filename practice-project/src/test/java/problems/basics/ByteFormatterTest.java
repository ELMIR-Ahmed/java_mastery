package problems.basics;

import java.util.Locale;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P02 — Afficher une taille de fichier")
class ByteFormatterTest {

    @Test
    @DisplayName("Moins de 1024 octets : valeur exacte en B")
    void formatsBytes() {
        assertEquals("0 B", ByteFormatter.format(0));
        assertEquals("1 B", ByteFormatter.format(1));
        assertEquals("1023 B", ByteFormatter.format(1023));
    }

    @Test
    @DisplayName("Conversion vers l'unité adaptée, avec une décimale")
    void formatsLargerUnits() {
        assertEquals("1.0 KB", ByteFormatter.format(1024));
        assertEquals("1.5 KB", ByteFormatter.format(1536));
        assertEquals("1.0 MB", ByteFormatter.format(1_048_576));
        assertEquals("5.0 MB", ByteFormatter.format(5_242_880));
        assertEquals("1.5 GB", ByteFormatter.format(1_610_612_736L));
        assertEquals("2.0 TB", ByteFormatter.format(2L * 1024 * 1024 * 1024 * 1024));
    }

    @Test
    @DisplayName("Les très grandes tailles restent exprimées en PB")
    void capsAtPetabytes() {
        assertEquals("8192.0 PB", ByteFormatter.format(Long.MAX_VALUE));
    }

    @Test
    @DisplayName("Le séparateur décimal est un point, même avec une Locale française")
    void usesDotWhateverTheLocale() {
        Locale previous = Locale.getDefault();
        try {
            Locale.setDefault(Locale.FRANCE);
            assertEquals("1.5 KB", ByteFormatter.format(1536));
        } finally {
            Locale.setDefault(previous);
        }
    }

    @Test
    @DisplayName("Une taille négative est refusée")
    void rejectsNegativeSize() {
        assertThrows(IllegalArgumentException.class, () -> ByteFormatter.format(-1));
    }
}
