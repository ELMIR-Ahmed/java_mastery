package problems.design;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Envoie un message à un utilisateur par son canal préféré.
 * Le service ne connaît aucun prestataire concret : il reçoit des NotificationChannel
 * (inversion des dépendances), ce qui permet de le tester avec de faux canaux.
 *
 * Règles :
 * - le constructeur refuse une liste null ou vide, et deux canaux de même nom (IllegalArgumentException) ;
 * - le destinataire est le téléphone pour le canal "sms", l'e-mail pour tous les autres ;
 * - si le canal préféré n'existe pas (ou est null), on utilise "email" ;
 * - si le canal choisi lève une RuntimeException, on réessaie une fois avec "email" (s'il n'était pas déjà le canal choisi) ;
 * - si l'envoi est impossible (pas de canal "email" disponible, ou "email" échoue aussi),
 *   on lève une NotificationFailedException qui conserve la dernière erreur comme cause (ou null s'il n'y en a pas).
 */
public class NotificationService {

    // TODO : déclarez les champs

    public NotificationService(List<NotificationChannel> channels) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** @return le nom du canal qui a réellement envoyé le message */
    public String send(User user, String message) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }
}
