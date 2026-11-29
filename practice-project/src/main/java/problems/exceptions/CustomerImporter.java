package problems.exceptions;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Importe des clients depuis les lignes d'un fichier CSV au format "email;nom complet;plafond de crédit".
 * Une ligne invalide ne doit jamais arrêter l'import des autres lignes.
 */
public final class CustomerImporter {

    private CustomerImporter() {
        // classe utilitaire : pas d'instance
    }

    /**
     * Analyse une ligne. Raisons d'erreur possibles, à respecter exactement :
     * "nombre de champs invalide", "e-mail invalide", "nom manquant", "plafond invalide".
     *
     * @param lineNumber numéro de la ligne dans le fichier (à partir de 1)
     * @param line contenu de la ligne
     * @return le client
     * @throws InvalidLineException si la ligne est invalide ; pour un plafond non numérique,
     *         la NumberFormatException d'origine est conservée comme cause
     */
    public static Customer parseLine(int lineNumber, String line) throws InvalidLineException {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * Importe toutes les lignes : les lignes vides (ou ne contenant que des espaces) sont ignorées,
     * les lignes valides donnent un client, les lignes invalides donnent un message d'erreur.
     * Les numéros de ligne commencent à 1 et comptent aussi les lignes vides.
     */
    public static ImportReport importAll(List<String> lines) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        List<String> lines = List.of(
                "salma@shop.ma;Salma El Idrissi;5000",
                "omar-shop.ma;Omar Tazi;1000",
                "",
                "yassine@shop.ma;;200",
                "nadia@shop.ma;Nadia Berrada;beaucoup",
                "karim@shop.ma;Karim Alami");
        ImportReport report = importAll(lines);
        System.out.println(report.imported().size());
        report.errors().forEach(System.out::println);
        try {
            parseLine(7, "x@y.ma;X;-1");
        } catch (InvalidLineException e) {
            System.out.println(e.getLineNumber() + " " + e.getReason());
        }
    }
}
