package problems.design;

/** Levée quand aucun canal n'a pu envoyer le message. Fichier fourni : ne le modifiez pas. */
public class NotificationFailedException extends RuntimeException {

    public NotificationFailedException(String message, Throwable cause) {
        super(message, cause);
    }
}
