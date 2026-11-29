package problems.streams;

import java.util.function.Predicate;

/**
 * Une règle de validation : un message et un test. Fichier fourni : ne le modifiez pas.
 *
 * @param message message affiché quand la règle n'est PAS respectée
 * @param check prédicat qui renvoie true si la règle est respectée
 */
public record Rule(String message, Predicate<String> check) {
}
