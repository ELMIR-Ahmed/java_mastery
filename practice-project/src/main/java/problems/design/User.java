package problems.design;

/**
 * Un destinataire. Fichier fourni : ne le modifiez pas.
 *
 * @param preferredChannel nom du canal préféré, par exemple "sms" ; peut être null
 */
public record User(String id, String email, String phone, String preferredChannel) {
}
