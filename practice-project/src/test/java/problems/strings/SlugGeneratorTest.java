package problems.strings;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DisplayName("P05 — Générer un slug d'URL")
class SlugGeneratorTest {

    @Test
    @DisplayName("Minuscules et tirets entre les mots")
    void basicSlug() {
        assertEquals("hello-world", SlugGenerator.slugify("Hello World"));
    }

    @Test
    @DisplayName("Les accents sont retirés")
    void removesAccents() {
        assertEquals("java-21-les-nouveautes", SlugGenerator.slugify("Java 21 : les nouveautés !"));
        assertEquals("cafe-creme-a-l-ecole", SlugGenerator.slugify("Café crème à l'école"));
        assertEquals("garcon", SlugGenerator.slugify("Garçon"));
    }

    @Test
    @DisplayName("Les séparateurs consécutifs donnent un seul tiret")
    void collapsesSeparators() {
        assertEquals("spring-boot-jpa", SlugGenerator.slugify("Spring   Boot && JPA"));
    }

    @Test
    @DisplayName("Aucun tiret au début ni à la fin")
    void trimsDashes() {
        assertEquals("spring-boot-jpa", SlugGenerator.slugify("  -- Spring Boot & JPA --  "));
    }

    @Test
    @DisplayName("Les chiffres sont conservés")
    void keepsDigits() {
        assertEquals("top-10-des-api-rest-2026", SlugGenerator.slugify("Top 10 des API REST (2026)"));
    }

    @Test
    @DisplayName("Un titre sans lettre ni chiffre donne une chaîne vide")
    void emptyResult() {
        assertEquals("", SlugGenerator.slugify("!!!"));
        assertEquals("", SlugGenerator.slugify(""));
    }

    @Test
    @DisplayName("null est refusé")
    void rejectsNull() {
        assertThrows(IllegalArgumentException.class, () -> SlugGenerator.slugify(null));
    }
}
