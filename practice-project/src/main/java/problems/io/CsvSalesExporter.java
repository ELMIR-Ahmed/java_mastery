package problems.io;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Exporte des ventes dans un fichier CSV pour le service comptable, puis relit le total.
 */
public final class CsvSalesExporter {

    public static final String HEADER = "orderId;customer;amount";

    private CsvSalesExporter() {
        // classe utilitaire : pas d'instance
    }

    /**
     * Écrit le fichier, en UTF-8 :
     * - les dossiers parents manquants sont créés ;
     * - la première ligne est HEADER ;
     * - chaque vente donne une ligne "orderId;customer;amount", où amount est en unités avec
     *   exactement deux décimales et un point ("1999" centimes donne "19.99") ;
     * - dans le nom du client, chaque ";" est remplacé par "," pour ne pas casser le format ;
     * - un fichier existant est remplacé.
     */
    public static void write(Path file, List<SaleRow> rows) throws IOException {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * Relit un fichier produit par write et renvoie la somme des montants, en centimes.
     * @throws java.nio.file.NoSuchFileException si le fichier n'existe pas
     */
    public static long readTotalCents(Path file) throws IOException {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) throws IOException {
        Path file = Files.createTempDirectory("exports").resolve("2026/11/ventes.csv");
        write(file, List.of(
                new SaleRow("CMD-1", "Salma El Idrissi", 125_000),
                new SaleRow("CMD-2", "Omar; Tazi", 1_999),
                new SaleRow("CMD-3", "Nadia Berrada", 5)));
        Files.readAllLines(file).forEach(System.out::println);
        System.out.println(readTotalCents(file));
    }
}
