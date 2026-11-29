package problems.streams;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DisplayName("P21 — Rapport de ventes avec les Streams")
class SalesReportTest {

    private static final LocalDate D1 = LocalDate.of(2026, 11, 27);
    private static final LocalDate D2 = LocalDate.of(2026, 11, 28);
    private static final List<Sale> SALES = List.of(
            new Sale("CMD-1", "C-SALMA", "Informatique", 120_000, D1),
            new Sale("CMD-1", "C-SALMA", "Accessoires", 5_000, D1),
            new Sale("CMD-2", "C-OMAR", "Informatique", 80_000, D2),
            new Sale("CMD-3", "C-YASSINE", "Accessoires", 15_000, D2),
            new Sale("CMD-4", "C-OMAR", "Livres", 30_000, D2));

    @Test
    @DisplayName("Chiffre d'affaires par catégorie, trié par nom")
    void revenueByCategory() {
        Map<String, Long> revenue = SalesReport.revenueByCategory(SALES);
        assertEquals(Map.of("Accessoires", 20_000L, "Informatique", 200_000L, "Livres", 30_000L), revenue);
        assertEquals(List.of("Accessoires", "Informatique", "Livres"), List.copyOf(revenue.keySet()));
    }

    @Test
    @DisplayName("Meilleurs clients, avec départage par identifiant")
    void topCustomers() {
        assertEquals(List.of("C-SALMA", "C-OMAR"), SalesReport.topCustomers(SALES, 2));
        assertEquals(List.of("C-SALMA", "C-OMAR", "C-YASSINE"), SalesReport.topCustomers(SALES, 10));
        List<Sale> tie = List.of(new Sale("A", "C-B", "x", 100, D1), new Sale("B", "C-A", "x", 100, D1));
        assertEquals(List.of("C-A", "C-B"), SalesReport.topCustomers(tie, 2));
    }

    @Test
    @DisplayName("Panier moyen calculé par commande, pas par ligne")
    void averageOrder() {
        assertEquals(62_500, SalesReport.averageOrderCents(SALES));
        assertEquals(0, SalesReport.averageOrderCents(List.of()));
        List<Sale> rounding = List.of(new Sale("A", "c", "x", 1, D1), new Sale("B", "c", "x", 2, D1));
        assertEquals(2, SalesReport.averageOrderCents(rounding));
    }

    @Test
    @DisplayName("Meilleur jour, le plus ancien en cas d'égalité")
    void bestDay() {
        assertEquals(Optional.of(D1), SalesReport.bestDay(SALES));
        assertEquals(Optional.empty(), SalesReport.bestDay(List.of()));
        List<Sale> d2Wins = List.of(new Sale("A", "c", "x", 10, D1), new Sale("B", "c", "x", 11, D2));
        assertEquals(Optional.of(D2), SalesReport.bestDay(d2Wins));
    }
}
