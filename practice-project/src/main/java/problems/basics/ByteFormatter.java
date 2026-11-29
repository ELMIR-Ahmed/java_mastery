package problems.basics;

import java.util.Locale;

/**
 * Affiche une taille de fichier dans une unité lisible, comme le font les explorateurs de fichiers.
 */
public final class ByteFormatter {

    private ByteFormatter() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param bytes taille en octets
     * @return la taille formatée, par exemple "512 B" ou "1.5 KB"
     * @throws IllegalArgumentException si la taille est négative
     */
    public static String format(long bytes) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        System.out.println(format(0));
        System.out.println(format(512));
        System.out.println(format(1024));
        System.out.println(format(1536));
        System.out.println(format(5_242_880));
        System.out.println(format(1_610_612_736L));
    }
}
