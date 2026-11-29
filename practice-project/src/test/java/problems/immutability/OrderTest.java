package problems.immutability;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P14 — Commande immuable")
class OrderTest {

    private static final OrderLine KEYBOARD = new OrderLine("SKU-1", 2, 1_500);
    private static final OrderLine MONITOR = new OrderLine("SKU-2", 1, 9_900);

    @Test
    @DisplayName("La classe est final et tous ses champs sont private final")
    void classIsImmutableByConstruction() {
        assertTrue(Modifier.isFinal(Order.class.getModifiers()), "Order doit être final");
        for (Field field : Order.class.getDeclaredFields()) {
            assertTrue(Modifier.isPrivate(field.getModifiers()), field.getName() + " doit être private");
            assertTrue(Modifier.isFinal(field.getModifiers()), field.getName() + " doit être final");
        }
    }

    @Test
    @DisplayName("Identifiant et total")
    void basicAccessors() {
        Order order = new Order("CMD-1", List.of(KEYBOARD, MONITOR));
        assertEquals("CMD-1", order.getId());
        assertEquals(12_900, order.totalCents());
    }

    @Test
    @DisplayName("Modifier la liste passée au constructeur ne modifie pas la commande")
    void defensiveCopyOnInput() {
        List<OrderLine> lines = new ArrayList<>(List.of(KEYBOARD));
        Order order = new Order("CMD-1", lines);
        lines.add(MONITOR);
        lines.set(0, MONITOR);
        assertEquals(List.of(KEYBOARD), order.getLines());
    }

    @Test
    @DisplayName("La liste renvoyée est en lecture seule")
    void linesAreReadOnly() {
        Order order = new Order("CMD-1", List.of(KEYBOARD));
        assertThrows(UnsupportedOperationException.class, () -> order.getLines().add(MONITOR));
        assertThrows(UnsupportedOperationException.class, () -> order.getLines().clear());
    }

    @Test
    @DisplayName("withLine renvoie une nouvelle commande et laisse l'originale intacte")
    void withLineReturnsNewOrder() {
        Order order = new Order("CMD-1", List.of(KEYBOARD));
        Order bigger = order.withLine(MONITOR);
        assertNotSame(order, bigger);
        assertEquals(3_000, order.totalCents());
        assertEquals(12_900, bigger.totalCents());
        assertEquals(List.of(KEYBOARD, MONITOR), bigger.getLines());
        assertEquals("CMD-1", bigger.getId());
    }

    @Test
    @DisplayName("withoutSku retire toutes les lignes de la référence")
    void withoutSku() {
        Order order = new Order("CMD-1", List.of(KEYBOARD, MONITOR, new OrderLine("SKU-1", 1, 1_500)));
        Order smaller = order.withoutSku("SKU-1");
        assertEquals(List.of(MONITOR), smaller.getLines());
        assertEquals(3, order.getLines().size());
    }

    @Test
    @DisplayName("withoutSku refuse de vider la commande")
    void withoutSkuCannotEmptyOrder() {
        Order order = new Order("CMD-1", List.of(KEYBOARD));
        assertThrows(IllegalStateException.class, () -> order.withoutSku("SKU-1"));
    }

    @Test
    @DisplayName("Identifiant et lignes obligatoires")
    void validatesInput() {
        assertThrows(IllegalArgumentException.class, () -> new Order(null, List.of(KEYBOARD)));
        assertThrows(IllegalArgumentException.class, () -> new Order("  ", List.of(KEYBOARD)));
        assertThrows(IllegalArgumentException.class, () -> new Order("CMD-1", List.of()));
        assertThrows(IllegalArgumentException.class, () -> new Order("CMD-1", null));
    }
}
