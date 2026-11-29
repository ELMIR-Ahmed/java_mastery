package problems.strings;

import java.util.Arrays;
import java.util.Locale;

/**
 * Détecte les anagrammes, par exemple pour repérer des noms de domaine suspects.
 */
public final class Anagram {

    private Anagram() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param a première chaîne
     * @param b seconde chaîne
     * @return true si a et b contiennent les mêmes lettres, sans tenir compte de la casse ni des espaces
     * @throws IllegalArgumentException si a ou b vaut null
     */
    public static boolean isAnagram(String a, String b) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        System.out.println(isAnagram("listen", "silent"));
        System.out.println(isAnagram("Listen", "Silent"));
        System.out.println(isAnagram("dormitory", "dirty room"));
        System.out.println(isAnagram("hello", "world"));
        System.out.println(isAnagram("abc", "abcd"));
    }
}
