package problems.references;

import java.util.ArrayList;
import java.util.List;

/**
 * Une facture. Fichier fourni : ne le modifiez pas.
 * Attention : getLines() renvoie la liste interne, sans copie.
 */
public class Invoice {

    private final String number;
    private final List<InvoiceLine> lines;

    public Invoice(String number, List<InvoiceLine> lines) {
        this.number = number;
        this.lines = new ArrayList<>(lines);
    }

    public String getNumber() {
        return number;
    }

    public List<InvoiceLine> getLines() {
        return lines;
    }

    public long totalCents() {
        long total = 0;
        for (InvoiceLine line : lines) {
            total += line.totalCents();
        }
        return total;
    }
}
