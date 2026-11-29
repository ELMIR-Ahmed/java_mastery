package problems.immutability;

import java.util.ArrayList;
import java.util.List;

/**
 * Démonstration. Fichier fourni : ne le modifiez pas.
 * Lancez ce main et comparez sa sortie avec la sortie attendue sur la plateforme.
 */
public class OrderDemo {

    public static void main(String[] args) {
        List<OrderLine> lines = new ArrayList<>(List.of(new OrderLine("SKU-1", 2, 1_500)));
        Order order = new Order("CMD-1", lines);
        lines.add(new OrderLine("SKU-9", 1, 100));
        System.out.println(order.getLines().size());

        Order bigger = order.withLine(new OrderLine("SKU-2", 1, 9_900));
        System.out.println(order.totalCents() + " " + bigger.totalCents());

        try {
            order.getLines().clear();
        } catch (UnsupportedOperationException e) {
            System.out.println("lecture seule");
        }
        System.out.println(bigger.withoutSku("SKU-1").totalCents());
    }
}
