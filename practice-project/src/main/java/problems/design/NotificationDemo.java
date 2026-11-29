package problems.design;

import java.util.List;

/**
 * Démonstration avec de faux canaux qui affichent les envois. Fichier fourni : ne le modifiez pas.
 */
public class NotificationDemo {

    record ConsoleChannel(String name, boolean broken) implements NotificationChannel {
        @Override
        public void send(String recipient, String message) {
            if (broken) {
                throw new IllegalStateException(name + " indisponible");
            }
            System.out.println("[" + name + "] " + recipient + " : " + message);
        }
    }

    public static void main(String[] args) {
        NotificationService service = new NotificationService(List.of(
                new ConsoleChannel("email", false),
                new ConsoleChannel("sms", false),
                new ConsoleChannel("push", true)));

        User salma = new User("U-1", "salma@shop.ma", "+212600000001", "sms");
        User omar = new User("U-2", "omar@shop.ma", "+212600000002", "push");
        User nadia = new User("U-3", "nadia@shop.ma", null, "fax");

        System.out.println(service.send(salma, "Votre colis arrive demain"));
        System.out.println(service.send(omar, "Votre facture est disponible"));
        System.out.println(service.send(nadia, "Bienvenue"));
    }
}
