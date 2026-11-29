package problems.design;

/**
 * Un canal de notification (e-mail, SMS, push…). Fichier fourni : ne le modifiez pas.
 */
public interface NotificationChannel {

    /** @return le nom du canal : "email", "sms", "push"… */
    String name();

    /** Envoie le message ; peut lever une RuntimeException si le prestataire échoue. */
    void send(String recipient, String message);
}
