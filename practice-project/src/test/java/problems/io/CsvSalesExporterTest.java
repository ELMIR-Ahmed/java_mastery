package problems.io;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.util.List;
import java.util.Locale;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P28 — Export CSV pour la comptabilité")
class CsvSalesExporterTest {

    private static Path newFile(String relative) throws IOException {
        return Files.createTempDirectory("csv-test").resolve(relative);
    }

    @Test
    @DisplayName("En-tête, lignes et montants avec deux décimales")
    void writesLines() throws IOException {
        Path file = newFile("ventes.csv");
        CsvSalesExporter.write(file, List.of(
                new SaleRow("CMD-1", "Salma", 125_000),
                new SaleRow("CMD-2", "Omar", 1_999),
                new SaleRow("CMD-3", "Nadia", 5),
                new SaleRow("CMD-4", "Karim", 100)));
        assertEquals(List.of("orderId;customer;amount", "CMD-1;Salma;1250.00", "CMD-2;Omar;19.99",
                "CMD-3;Nadia;0.05", "CMD-4;Karim;1.00"), Files.readAllLines(file, StandardCharsets.UTF_8));
    }

    @Test
    @DisplayName("Crée les dossiers manquants")
    void createsDirectories() throws IOException {
        Path file = newFile("2026/11/ventes.csv");
        CsvSalesExporter.write(file, List.of());
        assertEquals(List.of("orderId;customer;amount"), Files.readAllLines(file));
    }

    @Test
    @DisplayName("Le point-virgule d'un nom est remplacé par une virgule")
    void escapesSeparator() throws IOException {
        Path file = newFile("ventes.csv");
        CsvSalesExporter.write(file, List.of(new SaleRow("CMD-2", "Omar; Tazi", 100)));
        assertEquals("CMD-2;Omar, Tazi;1.00", Files.readAllLines(file).get(1));
    }

    @Test
    @DisplayName("UTF-8 et point décimal, même avec une Locale française")
    void encodingAndLocale() throws IOException {
        Locale previous = Locale.getDefault();
        try {
            Locale.setDefault(Locale.FRANCE);
            Path file = newFile("ventes.csv");
            CsvSalesExporter.write(file, List.of(new SaleRow("CMD-9", "Hélène Brahimi", 1_050)));
            assertEquals("CMD-9;Hélène Brahimi;10.50", Files.readAllLines(file, StandardCharsets.UTF_8).get(1));
        } finally {
            Locale.setDefault(previous);
        }
    }

    @Test
    @DisplayName("Un fichier existant est remplacé")
    void overwrites() throws IOException {
        Path file = newFile("ventes.csv");
        CsvSalesExporter.write(file, List.of(new SaleRow("A", "x", 1), new SaleRow("B", "y", 2)));
        CsvSalesExporter.write(file, List.of(new SaleRow("C", "z", 3)));
        assertEquals(2, Files.readAllLines(file).size());
    }

    @Test
    @DisplayName("readTotalCents relit la somme exacte")
    void readsTotal() throws IOException {
        Path file = newFile("ventes.csv");
        CsvSalesExporter.write(file, List.of(new SaleRow("1", "a", 125_000), new SaleRow("2", "b", 1_999), new SaleRow("3", "c", 5)));
        assertEquals(127_004, CsvSalesExporter.readTotalCents(file));
    }

    @Test
    @DisplayName("Fichier absent : NoSuchFileException")
    void missingFile() throws IOException {
        Path missing = newFile("absent.csv");
        assertThrows(NoSuchFileException.class, () -> CsvSalesExporter.readTotalCents(missing));
    }
}
