package problems.oop.users;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P13 — Égalité des utilisateurs")
class UserTest {

    @Test
    @DisplayName("L'e-mail est normalisé : espaces retirés, minuscules")
    void normalizesEmail() {
        User user = new User("  Salma@Shop.MA ", " Salma ");
        assertEquals("salma@shop.ma", user.getEmail());
        assertEquals("Salma", user.getDisplayName());
    }

    @Test
    @DisplayName("Nom d'affichage null : chaîne vide")
    void nullDisplayName() {
        assertEquals("", new User("omar@shop.ma", null).getDisplayName());
    }

    @Test
    @DisplayName("E-mail obligatoire")
    void requiresEmail() {
        assertThrows(IllegalArgumentException.class, () -> new User(null, "X"));
        assertThrows(IllegalArgumentException.class, () -> new User("   ", "X"));
    }

    @Test
    @DisplayName("equals : même e-mail, quels que soient la casse et le nom")
    void equalsByEmail() {
        User a = new User("Salma@Shop.ma", "Salma");
        User b = new User(" salma@shop.ma ", "Salma I.");
        assertEquals(a, b);
        assertEquals(b, a);
        assertFalse(a.equals(new User("omar@shop.ma", "Salma")));
    }

    @Test
    @DisplayName("equals respecte le contrat : réflexif, null et autre type")
    void equalsContract() {
        User a = new User("salma@shop.ma", "Salma");
        assertTrue(a.equals(a));
        assertFalse(a.equals(null));
        assertFalse(a.equals("salma@shop.ma"));
    }

    @Test
    @DisplayName("hashCode identique pour deux utilisateurs égaux")
    void hashCodeContract() {
        assertEquals(new User("SALMA@shop.ma", "A").hashCode(), new User("salma@shop.ma", "B").hashCode());
    }

    @Test
    @DisplayName("HashSet et HashMap ne contiennent pas de doublon")
    void worksInHashCollections() {
        Set<User> subscribers = new HashSet<>();
        subscribers.add(new User("Salma@Shop.ma", "Salma"));
        subscribers.add(new User(" salma@shop.ma ", "Salma I."));
        subscribers.add(new User("omar@shop.ma", "Omar"));
        assertEquals(2, subscribers.size());
        assertTrue(subscribers.contains(new User("OMAR@SHOP.MA", "")));

        Map<User, Integer> logins = new HashMap<>();
        logins.put(new User("salma@shop.ma", "Salma"), 3);
        assertEquals(3, logins.get(new User("Salma@shop.ma", "?")));
    }

    @Test
    @DisplayName("toString lisible")
    void readableToString() {
        assertEquals("User{email=salma@shop.ma, displayName=Salma}", new User("Salma@shop.ma", "Salma").toString());
    }
}
