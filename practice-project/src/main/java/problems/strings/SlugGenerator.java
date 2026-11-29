package problems.strings;

import java.text.Normalizer;
import java.util.Locale;

/**
 * Transforme le titre d'un article en « slug » utilisable dans une URL.
 */
public final class SlugGenerator {

    private SlugGenerator() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param title titre de l'article
     * @return le slug : minuscules, sans accents, mots séparés par un seul tiret
     * @throws IllegalArgumentException si title vaut null
     */
    public static String slugify(String title) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        System.out.println(slugify("Java 21 : les nouveautés !"));
        System.out.println(slugify("  Spring Boot & JPA  "));
        System.out.println(slugify("L'été 2026"));
        System.out.println(slugify("Café crème"));
        System.out.println("[" + slugify("!!!") + "]");
    }
}
