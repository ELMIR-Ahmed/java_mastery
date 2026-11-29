package problems.exceptions;

import java.lang.reflect.Modifier;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P23 — Import de clients avec exceptions métier")
class CustomerImporterTest {

    @Test
    @DisplayName("InvalidLineException est une exception checked")
    void isChecked() {
        assertTrue(Exception.class.isAssignableFrom(InvalidLineException.class));
        assertFalse(RuntimeException.class.isAssignableFrom(InvalidLineException.class), "elle ne doit pas hériter de RuntimeException");
        assertFalse(Modifier.isAbstract(InvalidLineException.class.getModifiers()));
    }

    @Test
    @DisplayName("Message, numéro de ligne, raison et cause")
    void exceptionData() {
        InvalidLineException simple = new InvalidLineException(3, "e-mail invalide");
        assertEquals("Ligne 3 : e-mail invalide", simple.getMessage());
        assertEquals(3, simple.getLineNumber());
        assertEquals("e-mail invalide", simple.getReason());
        assertNull(simple.getCause());

        NumberFormatException cause = new NumberFormatException("abc");
        InvalidLineException wrapped = new InvalidLineException(5, "plafond invalide", cause);
        assertEquals(cause, wrapped.getCause());
        assertEquals("Ligne 5 : plafond invalide", wrapped.getMessage());
    }

    @Test
    @DisplayName("Une ligne valide donne un client, e-mail en minuscules")
    void parsesValidLine() throws InvalidLineException {
        assertEquals(new Customer("salma@shop.ma", "Salma El Idrissi", 5000),
                CustomerImporter.parseLine(1, " Salma@Shop.MA ; Salma El Idrissi ; 5000 "));
        assertEquals(0, CustomerImporter.parseLine(1, "a@b.ma;A;0").creditLimit());
    }

    @Test
    @DisplayName("Chaque type d'erreur a sa raison exacte")
    void reasons() {
        assertEquals("nombre de champs invalide", reasonOf("a@b.ma;A"));
        assertEquals("nombre de champs invalide", reasonOf("a@b.ma;A;1;extra"));
        assertEquals("e-mail invalide", reasonOf("ab.ma;A;1"));
        assertEquals("e-mail invalide", reasonOf("@b.ma;A;1"));
        assertEquals("e-mail invalide", reasonOf("a@;A;1"));
        assertEquals("nom manquant", reasonOf("a@b.ma;  ;1"));
        assertEquals("plafond invalide", reasonOf("a@b.ma;A;beaucoup"));
        assertEquals("plafond invalide", reasonOf("a@b.ma;A;-1"));
        assertEquals("nombre de champs invalide", reasonOf("a@b.ma;A;1;"));
    }

    @Test
    @DisplayName("Un plafond non numérique conserve la NumberFormatException comme cause")
    void keepsCause() {
        InvalidLineException e = assertThrows(InvalidLineException.class, () -> CustomerImporter.parseLine(9, "a@b.ma;A;x"));
        assertTrue(e.getCause() instanceof NumberFormatException);
        assertEquals(9, e.getLineNumber());
    }

    @Test
    @DisplayName("importAll continue après une erreur et ignore les lignes vides")
    void importsEverything() {
        ImportReport report = CustomerImporter.importAll(List.of(
                "salma@shop.ma;Salma;5000",
                "omar-shop.ma;Omar;1000",
                "   ",
                "nadia@shop.ma;Nadia;200",
                "karim@shop.ma;Karim"));
        assertEquals(List.of("salma@shop.ma", "nadia@shop.ma"), report.imported().stream().map(Customer::email).toList());
        assertEquals(List.of("Ligne 2 : e-mail invalide", "Ligne 5 : nombre de champs invalide"), report.errors());
    }

    @Test
    @DisplayName("Fichier vide")
    void emptyFile() {
        ImportReport report = CustomerImporter.importAll(List.of());
        assertTrue(report.imported().isEmpty());
        assertTrue(report.errors().isEmpty());
    }

    private static String reasonOf(String line) {
        return assertThrows(InvalidLineException.class, () -> CustomerImporter.parseLine(1, line)).getReason();
    }
}
