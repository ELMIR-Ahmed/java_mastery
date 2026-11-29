package problems.exceptions;

import java.util.List;

/**
 * Résultat d'un import. Fichier fourni : ne le modifiez pas.
 *
 * @param imported clients valides, dans l'ordre du fichier
 * @param errors messages d'erreur, dans l'ordre du fichier
 */
public record ImportReport(List<Customer> imported, List<String> errors) {
}
