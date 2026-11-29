package problems.design;

import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P29 — Service de notification découplé")
class NotificationServiceTest {

    /** Faux canal : enregistre les envois, ou échoue à la demande. */
    static final class FakeChannel implements NotificationChannel {
        private final String name;
        private final RuntimeException failure;
        final List<String> sent = new ArrayList<>();

        FakeChannel(String name) { this(name, null); }
        FakeChannel(String name, RuntimeException failure) { this.name = name; this.failure = failure; }

        @Override public String name() { return name; }

        @Override public void send(String recipient, String message) {
            if (failure != null) throw failure;
            sent.add(recipient + "|" + message);
        }
    }

    private static final User SALMA = new User("U-1", "salma@shop.ma", "+212600000001", "sms");

    @Test
    @DisplayName("Le canal préféré est utilisé, avec le téléphone pour un SMS")
    void usesPreferredChannel() {
        FakeChannel email = new FakeChannel("email");
        FakeChannel sms = new FakeChannel("sms");
        NotificationService service = new NotificationService(List.of(email, sms));
        assertEquals("sms", service.send(SALMA, "Colis expédié"));
        assertEquals(List.of("+212600000001|Colis expédié"), sms.sent);
        assertTrue(email.sent.isEmpty());
    }

    @Test
    @DisplayName("L'adresse e-mail est utilisée pour les autres canaux")
    void emailRecipientForOtherChannels() {
        FakeChannel push = new FakeChannel("push");
        NotificationService service = new NotificationService(List.of(new FakeChannel("email"), push));
        service.send(new User("U-2", "omar@shop.ma", "+2126", "push"), "Promo");
        assertEquals(List.of("omar@shop.ma|Promo"), push.sent);
    }

    @Test
    @DisplayName("Canal inconnu ou absent : repli sur l'e-mail")
    void unknownChannelFallsBack() {
        FakeChannel email = new FakeChannel("email");
        NotificationService service = new NotificationService(List.of(email));
        assertEquals("email", service.send(new User("U-3", "nadia@shop.ma", null, "fax"), "Bienvenue"));
        assertEquals("email", service.send(new User("U-4", "karim@shop.ma", null, null), "Bienvenue"));
        assertEquals(2, email.sent.size());
    }

    @Test
    @DisplayName("Canal en panne : repli sur l'e-mail")
    void brokenChannelFallsBack() {
        FakeChannel email = new FakeChannel("email");
        NotificationService service = new NotificationService(List.of(email, new FakeChannel("sms", new IllegalStateException("opérateur en panne"))));
        assertEquals("email", service.send(SALMA, "Code : 4821"));
        assertEquals(List.of("salma@shop.ma|Code : 4821"), email.sent);
    }

    @Test
    @DisplayName("Tout échoue : NotificationFailedException avec la dernière cause")
    void everythingFails() {
        IllegalStateException emailDown = new IllegalStateException("SMTP en panne");
        NotificationService service = new NotificationService(List.of(
                new FakeChannel("email", emailDown), new FakeChannel("sms", new IllegalStateException("SMS en panne"))));
        NotificationFailedException e = assertThrows(NotificationFailedException.class, () -> service.send(SALMA, "x"));
        assertSame(emailDown, e.getCause());
    }

    @Test
    @DisplayName("L'e-mail en panne n'est pas réessayé deux fois")
    void emailNotRetriedTwice() {
        int[] attempts = {0};
        NotificationChannel flaky = new NotificationChannel() {
            @Override public String name() { return "email"; }
            @Override public void send(String recipient, String message) { attempts[0]++; throw new IllegalStateException(); }
        };
        NotificationService service = new NotificationService(List.of(flaky));
        assertThrows(NotificationFailedException.class, () -> service.send(new User("U", "a@b.ma", null, "email"), "x"));
        assertEquals(1, attempts[0]);
    }

    @Test
    @DisplayName("Pas de canal e-mail de repli : échec explicite")
    void noEmailFallback() {
        NotificationService service = new NotificationService(List.of(new FakeChannel("sms")));
        NotificationFailedException e = assertThrows(NotificationFailedException.class,
                () -> service.send(new User("U", "a@b.ma", null, "push"), "x"));
        assertTrue(e.getCause() == null || e.getCause() instanceof RuntimeException);
    }

    @Test
    @DisplayName("Liste vide, nulle ou canaux en double refusés")
    void validatesChannels() {
        assertThrows(IllegalArgumentException.class, () -> new NotificationService(List.of()));
        assertThrows(IllegalArgumentException.class, () -> new NotificationService(null));
        assertThrows(IllegalArgumentException.class,
                () -> new NotificationService(List.of(new FakeChannel("email"), new FakeChannel("email"))));
    }
}
