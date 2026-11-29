package problems.wrappers;

import java.util.Objects;

/**
 * Lit les paramètres de pagination et de filtre d'une requête HTTP, reçus sous forme de texte.
 */
public final class RequestParams {

    public static final int DEFAULT_PAGE = 1;
    public static final int DEFAULT_SIZE = 20;
    public static final int MAX_SIZE = 100;

    private RequestParams() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param raw valeur du paramètre "page", éventuellement null, vide ou entourée d'espaces
     * @return le numéro de page ; DEFAULT_PAGE si la valeur est absente, invalide ou inférieure à 1
     */
    public static int parsePage(String raw) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @param raw valeur du paramètre "size"
     * @return la taille de page ; DEFAULT_SIZE si absente ou invalide, ramenée dans l'intervalle [1, MAX_SIZE]
     */
    public static int parseSize(String raw) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @param raw valeur d'un filtre facultatif "customerId"
     * @return null si la valeur est absente ou vide, sinon l'identifiant
     * @throws IllegalArgumentException si la valeur n'est pas un nombre entier
     */
    public static Long parseOptionalId(String raw) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return true si les deux identifiants sont égaux ou tous les deux null ; ne lève jamais d'exception
     */
    public static boolean sameId(Long first, Long second) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        System.out.println(parsePage(" 3 "));
        System.out.println(parsePage("abc"));
        System.out.println(parseSize("500"));
        System.out.println(parseOptionalId(""));
        System.out.println(sameId(1000L, 1000L));
        System.out.println(sameId(null, 7L));
    }
}
