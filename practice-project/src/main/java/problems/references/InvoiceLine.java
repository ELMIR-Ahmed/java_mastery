package problems.references;

/**
 * Une ligne de facture. Fichier fourni : ne le modifiez pas.
 * Attention : cette classe est volontairement mutable.
 */
public class InvoiceLine {

    private final String product;
    private final int quantity;
    private long unitPriceCents;

    public InvoiceLine(String product, int quantity, long unitPriceCents) {
        this.product = product;
        this.quantity = quantity;
        this.unitPriceCents = unitPriceCents;
    }

    public String getProduct() {
        return product;
    }

    public int getQuantity() {
        return quantity;
    }

    public long getUnitPriceCents() {
        return unitPriceCents;
    }

    public void setUnitPriceCents(long unitPriceCents) {
        this.unitPriceCents = unitPriceCents;
    }

    public long totalCents() {
        return unitPriceCents * quantity;
    }
}
