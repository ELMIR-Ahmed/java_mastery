package problems.strings;

import java.time.LocalDateTime;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P08 — Analyser une ligne de log")
class LogLineParserTest {

    @Test
    @DisplayName("Une ligne complète est découpée en quatre parties")
    void parsesFullLine() {
        LogEntry entry = LogLineParser.parse("2026-11-29T10:15:02 ERROR [payment-service] Timeout after 3000 ms");
        assertEquals(LocalDateTime.of(2026, 11, 29, 10, 15, 2), entry.timestamp());
        assertEquals("ERROR", entry.level());
        assertEquals("payment-service", entry.service());
        assertEquals("Timeout after 3000 ms", entry.message());
    }

    @Test
    @DisplayName("Le message peut contenir des crochets et des espaces multiples")
    void messageCanContainBrackets() {
        LogEntry entry = LogLineParser.parse("2026-01-05T08:00:00 WARN [api-gateway] Retry [2/3]  for /orders  ");
        assertEquals("Retry [2/3]  for /orders", entry.message());
    }

    @Test
    @DisplayName("Le message peut être vide")
    void emptyMessage() {
        assertEquals("", LogLineParser.parse("2026-01-05T08:00:00 INFO [cron]").message());
    }

    @Test
    @DisplayName("Tous les niveaux valides sont acceptés")
    void acceptsAllLevels() {
        for (String level : new String[] {"TRACE", "DEBUG", "INFO", "WARN", "ERROR"}) {
            assertEquals(level, LogLineParser.parse("2026-01-05T08:00:00 " + level + " [svc] ok").level());
        }
    }

    @Test
    @DisplayName("Niveau inconnu, date invalide ou format cassé : refusé")
    void rejectsMalformedLines() {
        assertThrows(IllegalArgumentException.class, () -> LogLineParser.parse("2026-11-29T10:15:02 FATAL [api] Boom"));
        assertThrows(IllegalArgumentException.class, () -> LogLineParser.parse("29/11/2026 ERROR [api] Boom"));
        assertThrows(IllegalArgumentException.class, () -> LogLineParser.parse("2026-11-29T10:15:02 ERROR api Boom"));
        assertThrows(IllegalArgumentException.class, () -> LogLineParser.parse("2026-11-29T10:15:02 ERROR [api Boom"));
        assertThrows(IllegalArgumentException.class, () -> LogLineParser.parse("2026-11-29T10:15:02 ERROR [] Boom"));
        assertThrows(IllegalArgumentException.class, () -> LogLineParser.parse("2026-11-29T10:15:02"));
    }

    @Test
    @DisplayName("Ligne null ou vide : refusée")
    void rejectsEmpty() {
        assertThrows(IllegalArgumentException.class, () -> LogLineParser.parse(null));
        assertThrows(IllegalArgumentException.class, () -> LogLineParser.parse("   "));
    }
}
