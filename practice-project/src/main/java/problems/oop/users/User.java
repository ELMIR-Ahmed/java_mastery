package problems.oop.users;

import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Un utilisateur, identifié par son adresse e-mail.
 *
 * Règles :
 * - l'e-mail est obligatoire ; il est stocké sans espaces aux extrémités et en minuscules ;
 * - un nom d'affichage null devient une chaîne vide ; il est stocké sans espaces aux extrémités ;
 * - deux utilisateurs sont égaux si et seulement si leurs e-mails normalisés sont égaux ;
 * - hashCode() respecte le contrat avec equals() ;
 * - toString() renvoie par exemple : User{email=salma@shop.ma, displayName=Salma}
 */
public final class User {

    private final String email;
    private final String displayName;

    /**
     * @throws IllegalArgumentException si l'e-mail est null ou vide
     */
    public User(String email, String displayName) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public String getEmail() {
        return email;
    }

    public String getDisplayName() {
        return displayName;
    }

    @Override
    public boolean equals(Object o) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    @Override
    public int hashCode() {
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
        Set<User> subscribers = new HashSet<>();
        subscribers.add(new User("Salma@Shop.ma", "Salma"));
        subscribers.add(new User(" salma@shop.ma ", "Salma I."));
        System.out.println(subscribers.size());
        System.out.println(new User("omar@shop.ma", "Omar").equals(new User("OMAR@shop.ma", "O.")));
        System.out.println(new User("omar@shop.ma", "Omar").equals(null));
        System.out.println(new User("salma@shop.ma", " Salma "));
    }
}
