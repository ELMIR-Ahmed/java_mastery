package problems.strings;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P04 — Détecter des anagrammes")
class AnagramTest {

    @Test
    @DisplayName("Cas simple")
    void simpleAnagram() {
        assertTrue(Anagram.isAnagram("listen", "silent"));
    }

    @Test
    @DisplayName("La casse est ignorée")
    void ignoresCase() {
        assertTrue(Anagram.isAnagram("Listen", "SILENT"));
    }

    @Test
    @DisplayName("Les espaces sont ignorés")
    void ignoresSpaces() {
        assertTrue(Anagram.isAnagram("dormitory", "dirty room"));
        assertTrue(Anagram.isAnagram("  a b c ", "cba"));
    }

    @Test
    @DisplayName("Lettres différentes ou longueurs différentes : faux")
    void detectsNonAnagrams() {
        assertFalse(Anagram.isAnagram("hello", "world"));
        assertFalse(Anagram.isAnagram("abc", "abcd"));
    }

    @Test
    @DisplayName("Chaque lettre doit apparaître le même nombre de fois")
    void countsOccurrences() {
        assertFalse(Anagram.isAnagram("aab", "abb"));
    }

    @Test
    @DisplayName("Deux chaînes vides sont des anagrammes")
    void emptyStrings() {
        assertTrue(Anagram.isAnagram("", ""));
    }

    @Test
    @DisplayName("null est refusé")
    void rejectsNull() {
        assertThrows(IllegalArgumentException.class, () -> Anagram.isAnagram(null, "a"));
        assertThrows(IllegalArgumentException.class, () -> Anagram.isAnagram("a", null));
    }
}
