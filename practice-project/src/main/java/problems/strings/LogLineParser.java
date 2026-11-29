package problems.strings;

import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;

/**
 * Analyse les lignes de log d'une application au format :
 * <date ISO> <NIVEAU> [<service>] <message>
 */
public final class LogLineParser {

    private static final List<String> LEVELS = List.of("TRACE", "DEBUG", "INFO", "WARN", "ERROR");

    private LogLineParser() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param line ligne de log
     * @return l'entrée analysée
     * @throws IllegalArgumentException si la ligne est null, vide ou mal formée
     */
    public static LogEntry parse(String line) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        LogEntry entry = parse("2026-11-29T10:15:02 ERROR [payment-service] Timeout after 3000 ms");
        System.out.println(entry.timestamp());
        System.out.println(entry.level());
        System.out.println(entry.service());
        System.out.println(entry.message());
        System.out.println(parse("2026-11-29T10:15:03 INFO [auth-service] User 42 logged in"));
    }
}
