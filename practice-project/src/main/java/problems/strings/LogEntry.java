package problems.strings;

import java.time.LocalDateTime;

/**
 * Une ligne de log analysée. Fichier fourni : ne le modifiez pas.
 * (Les records sont détaillés dans le module 7 : retenez simplement qu'un record
 * est une classe immuable avec un constructeur, des accesseurs et un toString().)
 *
 * @param timestamp date et heure de l'événement
 * @param level niveau : TRACE, DEBUG, INFO, WARN ou ERROR
 * @param service nom du service entre crochets
 * @param message texte libre
 */
public record LogEntry(LocalDateTime timestamp, String level, String service, String message) {
}
