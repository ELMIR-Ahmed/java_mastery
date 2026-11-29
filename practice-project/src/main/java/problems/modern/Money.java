package problems.modern;

import java.math.BigDecimal;
import java.util.Locale;

/**
 * Un montant dans une devise, sous forme de record immuable.
 *
 * Règles :
 * - la devise est obligatoire et fait exactement 3 lettres ; elle est stockée en majuscules ("mad" devient "MAD") ;
 * - le montant est en centimes et peut être négatif (remboursement) ;
 * - les opérations entre deux devises différentes lèvent une IllegalArgumentException ;
 * - toString() renvoie le montant avec deux décimales et la devise, par exemple "19.99 MAD" ou "-5.00 EUR".
 */
public record Money(long cents, String currency) {

    /** Constructeur compact : validez et normalisez la devise. */
    public Money {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * Crée un montant à partir d'un texte comme "19.99" ou "250".
     * @throws IllegalArgumentException si le texte n'est pas un nombre ou a plus de 2 décimales
     */
    public static Money of(String amount, String currency) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public Money plus(Money other) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public Money minus(Money other) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public Money times(int factor) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public boolean isNegative() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    @Override
    public String toString() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        Money price = Money.of("19.99", "mad");
        System.out.println(price);
        System.out.println(price.times(3).plus(Money.of("5", "MAD")));
        System.out.println(Money.of("10", "EUR").minus(Money.of("15.50", "EUR")));
        System.out.println(price.equals(new Money(1999, "MAD")));
        try {
            price.plus(Money.of("1", "EUR"));
        } catch (IllegalArgumentException e) {
            System.out.println("devises différentes");
        }
    }
}
