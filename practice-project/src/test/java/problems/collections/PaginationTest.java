package problems.collections;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P20 — Pagination générique")
class PaginationTest {

    private static final List<String> INVOICES = List.of("FAC-1", "FAC-2", "FAC-3", "FAC-4", "FAC-5");

    @Test
    @DisplayName("Pages complètes, page partielle et page au-delà de la fin")
    void pages() {
        assertEquals(List.of("FAC-1", "FAC-2"), Pagination.page(INVOICES, 1, 2));
        assertEquals(List.of("FAC-3", "FAC-4"), Pagination.page(INVOICES, 2, 2));
        assertEquals(List.of("FAC-5"), Pagination.page(INVOICES, 3, 2));
        assertEquals(List.of(), Pagination.page(INVOICES, 4, 2));
        assertEquals(List.of(), Pagination.page(List.of(), 1, 10));
    }

    @Test
    @DisplayName("Fonctionne avec n'importe quel type")
    void isGeneric() {
        List<Integer> numbers = List.of(1, 2, 3);
        List<Integer> page = Pagination.page(numbers, 2, 2);
        assertEquals(List.of(3), page);
    }

    @Test
    @DisplayName("La page est indépendante de la liste d'origine")
    void pageIsIndependent() {
        List<String> source = new ArrayList<>(INVOICES);
        List<String> page = Pagination.page(source, 1, 2);
        source.set(0, "MODIFIÉ");
        assertEquals("FAC-1", page.get(0));
    }

    @Test
    @DisplayName("Pas de débordement pour un très grand numéro de page")
    void noOverflow() {
        assertEquals(List.of(), Pagination.page(INVOICES, Integer.MAX_VALUE, Integer.MAX_VALUE));
    }

    @Test
    @DisplayName("Paramètres invalides refusés")
    void rejectsInvalid() {
        assertThrows(IllegalArgumentException.class, () -> Pagination.page(INVOICES, 0, 2));
        assertThrows(IllegalArgumentException.class, () -> Pagination.page(INVOICES, 1, 0));
        assertThrows(IllegalArgumentException.class, () -> Pagination.totalPages(-1, 10));
        assertThrows(IllegalArgumentException.class, () -> Pagination.totalPages(10, 0));
    }

    @Test
    @DisplayName("Nombre de pages arrondi au supérieur")
    void totalPages() {
        assertEquals(3, Pagination.totalPages(5, 2));
        assertEquals(2, Pagination.totalPages(4, 2));
        assertEquals(0, Pagination.totalPages(0, 10));
        assertEquals(1, Pagination.totalPages(1, 10));
        assertEquals(Integer.MAX_VALUE, Pagination.totalPages(Integer.MAX_VALUE, 1));
    }

    @Test
    @DisplayName("maxOf avec différents types comparables")
    void maxOf() {
        assertEquals(450, Pagination.maxOf(List.of(120, 450, 300)));
        assertEquals("zeta", Pagination.maxOf(List.of("alpha", "zeta", "beta")));
        assertEquals(LocalDate.of(2026, 12, 1),
                Pagination.maxOf(List.of(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 12, 1))));
        assertThrows(NoSuchElementException.class, () -> Pagination.maxOf(List.<Integer>of()));
    }
}
