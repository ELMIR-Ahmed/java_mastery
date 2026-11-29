package problems.streams;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.stream.Collectors;

/**
 * Calcule les indicateurs d'un tableau de bord commercial à partir des ventes.
 * Toutes les méthodes s'écrivent avec l'API Stream, sans boucle for.
 */
public final class SalesReport {

    private SalesReport() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @return le chiffre d'affaires par catégorie, trié par nom de catégorie
     */
    public static Map<String, Long> revenueByCategory(List<Sale> sales) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return les identifiants des n clients au plus gros chiffre d'affaires, du plus gros au plus petit ;
     *         à égalité, par identifiant croissant
     */
    public static List<String> topCustomers(List<Sale> sales, int n) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return le panier moyen : total de chaque commande (orderId), puis moyenne des commandes,
     *         arrondie au centime le plus proche ; 0 s'il n'y a aucune vente
     */
    public static long averageOrderCents(List<Sale> sales) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return le jour au plus gros chiffre d'affaires ; à égalité, le plus ancien ; vide s'il n'y a aucune vente
     */
    public static Optional<LocalDate> bestDay(List<Sale> sales) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        LocalDate d1 = LocalDate.of(2026, 11, 27);
        LocalDate d2 = LocalDate.of(2026, 11, 28);
        List<Sale> sales = List.of(
                new Sale("CMD-1", "C-SALMA", "Informatique", 120_000, d1),
                new Sale("CMD-1", "C-SALMA", "Accessoires", 5_000, d1),
                new Sale("CMD-2", "C-OMAR", "Informatique", 80_000, d2),
                new Sale("CMD-3", "C-YASSINE", "Accessoires", 15_000, d2),
                new Sale("CMD-4", "C-OMAR", "Livres", 30_000, d2));
        System.out.println(revenueByCategory(sales));
        System.out.println(topCustomers(sales, 2));
        System.out.println(averageOrderCents(sales));
        System.out.println(bestDay(sales).orElseThrow());
        System.out.println(bestDay(List.of()).isPresent());
    }
}
