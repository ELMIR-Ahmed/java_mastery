package problems.streams;

import java.util.List;
import java.util.function.Predicate;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P22 — Politique de mots de passe")
class PasswordPolicyTest {


    @Test
    @DisplayName("Six règles, dans l'ordre et avec les bons messages")
    void defaultRules() {
        assertEquals(List.of("Au moins 12 caractères", "Au moins une majuscule", "Au moins une minuscule",
                        "Au moins un chiffre", "Au moins un caractère spécial", "Aucun espace"),
                PasswordPolicy.defaultRules().stream().map(Rule::message).toList());
    }

    @Test
    @DisplayName("Un mot de passe solide ne viole aucune règle")
    void strongPassword() {
        assertEquals(List.of(), PasswordPolicy.violations("Casablanca#2026", PasswordPolicy.defaultRules()));
    }

    @Test
    @DisplayName("Toutes les règles violées sont listées, dans l'ordre")
    void listsAllViolations() {
        assertEquals(List.of("Au moins 12 caractères", "Au moins une majuscule", "Au moins un caractère spécial"),
                PasswordPolicy.violations("salma2026", PasswordPolicy.defaultRules()));
        assertEquals(List.of("Aucun espace"), PasswordPolicy.violations("Mot de passe 1!", PasswordPolicy.defaultRules()));
        assertEquals(6 - 1, PasswordPolicy.violations("", PasswordPolicy.defaultRules()).size());
    }

    @Test
    @DisplayName("Un espace n'est pas un caractère spécial")
    void spaceIsNotSpecial() {
        assertTrue(PasswordPolicy.violations("Abcdefghij 12", PasswordPolicy.defaultRules()).contains("Au moins un caractère spécial"));
    }

    @Test
    @DisplayName("Fonctionne avec des règles personnalisées")
    void customRules() {
        List<Rule> custom = List.of(new Rule("Pas le nom de l'entreprise", p -> !p.toLowerCase().contains("acme")));
        assertEquals(List.of("Pas le nom de l'entreprise"), PasswordPolicy.violations("Acme2026!", custom));
    }

    @Test
    @DisplayName("allOf combine toutes les règles")
    void allOf() {
        Predicate<String> valid = PasswordPolicy.allOf(PasswordPolicy.defaultRules());
        assertTrue(valid.test("Casablanca#2026"));
        assertFalse(valid.test("salma2026"));
        assertTrue(PasswordPolicy.allOf(List.of()).test(""));
    }

    @Test
    @DisplayName("Mot de passe null refusé")
    void rejectsNull() {
        assertThrows(IllegalArgumentException.class, () -> PasswordPolicy.violations(null, PasswordPolicy.defaultRules()));
    }
}
