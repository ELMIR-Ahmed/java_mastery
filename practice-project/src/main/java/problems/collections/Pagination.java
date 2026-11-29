package problems.collections;

import java.util.List;
import java.util.NoSuchElementException;

/**
 * Outils génériques de pagination et de recherche, réutilisables pour n'importe quel type d'élément.
 */
public final class Pagination {

    private Pagination() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param items tous les éléments
     * @param pageNumber numéro de page, à partir de 1
     * @param pageSize nombre d'éléments par page, strictement positif
     * @return les éléments de la page demandée (liste vide si la page est au-delà de la fin)
     * @throws IllegalArgumentException si pageNumber ou pageSize n'est pas strictement positif
     */
    public static <T> List<T> page(List<T> items, int pageNumber, int pageSize) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return le nombre de pages nécessaires (0 s'il n'y a aucun élément)
     * @throws IllegalArgumentException si totalItems est négatif ou pageSize n'est pas strictement positif
     */
    public static int totalPages(int totalItems, int pageSize) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return le plus grand élément selon son ordre naturel
     * @throws NoSuchElementException si la liste est vide
     */
    public static <T extends Comparable<? super T>> T maxOf(List<? extends T> items) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        List<String> invoices = List.of("FAC-1", "FAC-2", "FAC-3", "FAC-4", "FAC-5");
        System.out.println(page(invoices, 2, 2));
        System.out.println(page(invoices, 3, 2));
        System.out.println(page(invoices, 4, 2));
        System.out.println(totalPages(5, 2) + " " + totalPages(0, 10));
        System.out.println(maxOf(List.of(120, 450, 300)));
    }
}
