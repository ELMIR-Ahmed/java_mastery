package problems.strings;

/**
 * Compression RLE (Run-Length Encoding), utilisée dans certains formats d'image et de fax.
 */
public final class RunLengthEncoder {

    private RunLengthEncoder() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param text texte à compresser, sans chiffres
     * @return le texte compressé, par exemple "3A2B1C" pour "AAABBC"
     * @throws IllegalArgumentException si text vaut null ou contient un chiffre
     */
    public static String encode(String text) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @param encoded texte compressé, par exemple "12W1B"
     * @return le texte d'origine
     * @throws IllegalArgumentException si encoded vaut null ou n'est pas un encodage valide
     */
    public static String decode(String encoded) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        System.out.println(encode("AAABBC"));
        System.out.println(encode("WWWWWWWWWWWWB"));
        System.out.println(encode("ABC"));
        System.out.println("[" + encode("") + "]");
        System.out.println(decode("3A2B1C"));
        System.out.println(decode("12W1B"));
    }
}
