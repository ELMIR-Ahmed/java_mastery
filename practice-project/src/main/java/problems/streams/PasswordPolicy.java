package problems.streams;

import java.util.List;
import java.util.function.Predicate;

/**
 * Politique de mots de passe construite avec des lambdas : chaque règle est une donnée,
 * on peut en ajouter sans modifier le code de validation.
 */
public final class PasswordPolicy {

    private PasswordPolicy() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @return les règles par défaut, dans cet ordre et avec exactement ces messages :
     *         "Au moins 12 caractères", "Au moins une majuscule", "Au moins une minuscule",
     *         "Au moins un chiffre", "Au moins un caractère spécial" (ni lettre, ni chiffre, ni espace), "Aucun espace"
     */
    public static List<Rule> defaultRules() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return les messages des règles NON respectées, dans l'ordre des règles ; liste vide si tout est respecté
     * @throws IllegalArgumentException si password est null
     */
    public static List<String> violations(String password, List<Rule> rules) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /**
     * @return un prédicat qui vaut true seulement si TOUTES les règles sont respectées
     *         (pour une liste vide, il vaut toujours true)
     */
    public static Predicate<String> allOf(List<Rule> rules) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        List<Rule> rules = defaultRules();
        System.out.println(violations("salma2026", rules));
        System.out.println(violations("Casablanca#2026", rules));
        System.out.println(violations("Mot de passe 1!", rules));
        System.out.println(allOf(rules).test("Casablanca#2026"));
        System.out.println(allOf(List.of()).test(""));
    }
}
