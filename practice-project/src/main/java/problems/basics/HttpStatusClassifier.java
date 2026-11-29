package problems.basics;

/**
 * Classe un code de statut HTTP dans sa catégorie.
 */
public final class HttpStatusClassifier {

    private HttpStatusClassifier() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param status code de statut HTTP
     * @return INFORMATIONAL, SUCCESS, REDIRECTION, CLIENT_ERROR ou SERVER_ERROR
     * @throws IllegalArgumentException si le code n'est pas compris entre 100 et 599
     */
    public static String classify(int status) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        System.out.println(classify(200));
        System.out.println(classify(301));
        System.out.println(classify(404));
        System.out.println(classify(503));
        System.out.println(classify(100));
    }
}
