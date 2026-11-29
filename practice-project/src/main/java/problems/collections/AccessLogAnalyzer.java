package problems.collections;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Analyse un journal d'accès d'API. Chaque ligne a la forme "METHODE CHEMIN STATUT",
 * par exemple "GET /api/orders 200".
 */
public final class AccessLogAnalyzer {

    private AccessLogAnalyzer() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param lines lignes du journal, toutes bien formées
     * @param n nombre d'endpoints à renvoyer
     * @return les n endpoints ("METHODE CHEMIN") les plus appelés, du plus fréquent au moins fréquent ;
     *         à égalité, par ordre alphabétique ; moins de n s'il y en a moins
     * @throws IllegalArgumentException si lines est null ou n négatif
     */
    public static List<String> topEndpoints(List<String> lines, int n) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return la proportion de réponses en erreur serveur (statut 500 à 599), entre 0 et 1 ; 0 si le journal est vide
     */
    public static double serverErrorRate(List<String> lines) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        List<String> log = List.of(
                "GET /api/orders 200",
                "POST /api/orders 201",
                "GET /api/orders 200",
                "GET /api/products 503",
                "GET /api/products 200",
                "GET /api/orders 500",
                "DELETE /api/cart 204");
        System.out.println(topEndpoints(log, 2));
        System.out.println(topEndpoints(log, 10).size());
        System.out.println(serverErrorRate(log));
    }
}
