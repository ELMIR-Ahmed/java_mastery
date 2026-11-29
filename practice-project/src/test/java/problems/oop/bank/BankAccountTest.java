package problems.oop.bank;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("P12 — Compte bancaire encapsulé")
class BankAccountTest {

    private BankAccount salma;
    private BankAccount omar;

    @BeforeEach
    void createAccounts() {
        salma = new BankAccount("MA-001");
        omar = new BankAccount("MA-002");
    }

    @Test
    @DisplayName("Un nouveau compte a un solde nul et un historique vide")
    void newAccount() {
        assertEquals("MA-001", salma.getAccountId());
        assertEquals(0, salma.getBalanceCents());
        assertTrue(salma.getTransactions().isEmpty());
    }

    @Test
    @DisplayName("Identifiant obligatoire")
    void requiresAccountId() {
        assertThrows(IllegalArgumentException.class, () -> new BankAccount(null));
        assertThrows(IllegalArgumentException.class, () -> new BankAccount("  "));
    }

    @Test
    @DisplayName("Dépôt puis retrait")
    void depositAndWithdraw() {
        salma.deposit(10_000);
        salma.withdraw(2_500);
        assertEquals(7_500, salma.getBalanceCents());
        assertEquals(List.of(new Transaction("DEPOSIT", 10_000), new Transaction("WITHDRAWAL", 2_500)),
                salma.getTransactions());
    }

    @Test
    @DisplayName("Montants nuls ou négatifs refusés, sans effet")
    void rejectsNonPositiveAmounts() {
        assertThrows(IllegalArgumentException.class, () -> salma.deposit(0));
        assertThrows(IllegalArgumentException.class, () -> salma.deposit(-100));
        assertThrows(IllegalArgumentException.class, () -> salma.withdraw(0));
        assertEquals(0, salma.getBalanceCents());
        assertTrue(salma.getTransactions().isEmpty());
    }

    @Test
    @DisplayName("Retrait supérieur au solde : exception et aucun changement")
    void insufficientFunds() {
        salma.deposit(1_000);
        assertThrows(InsufficientFundsException.class, () -> salma.withdraw(1_001));
        assertEquals(1_000, salma.getBalanceCents());
        assertEquals(1, salma.getTransactions().size());
    }

    @Test
    @DisplayName("On peut retirer exactement tout le solde")
    void withdrawWholeBalance() {
        salma.deposit(1_000);
        salma.withdraw(1_000);
        assertEquals(0, salma.getBalanceCents());
    }

    @Test
    @DisplayName("Virement : les deux comptes et leurs historiques sont mis à jour")
    void transfer() {
        salma.deposit(10_000);
        salma.transferTo(omar, 2_500);
        assertEquals(7_500, salma.getBalanceCents());
        assertEquals(2_500, omar.getBalanceCents());
        assertEquals(new Transaction("TRANSFER_OUT", 2_500), salma.getTransactions().get(1));
        assertEquals(List.of(new Transaction("TRANSFER_IN", 2_500)), omar.getTransactions());
    }

    @Test
    @DisplayName("Virement refusé : aucun des deux comptes ne change")
    void failedTransferIsAtomic() {
        salma.deposit(1_000);
        assertThrows(InsufficientFundsException.class, () -> salma.transferTo(omar, 5_000));
        assertEquals(1_000, salma.getBalanceCents());
        assertEquals(0, omar.getBalanceCents());
        assertEquals(1, salma.getTransactions().size());
        assertTrue(omar.getTransactions().isEmpty());
    }

    @Test
    @DisplayName("Virement vers soi-même ou vers null refusé")
    void rejectsInvalidTransferTarget() {
        salma.deposit(1_000);
        assertThrows(IllegalArgumentException.class, () -> salma.transferTo(salma, 100));
        assertThrows(IllegalArgumentException.class, () -> salma.transferTo(new BankAccount("MA-001"), 100));
        assertThrows(IllegalArgumentException.class, () -> salma.transferTo(null, 100));
        assertEquals(1_000, salma.getBalanceCents());
    }

    @Test
    @DisplayName("L'historique renvoyé ne permet pas de modifier le compte")
    void historyIsReadOnly() {
        salma.deposit(1_000);
        List<Transaction> history = salma.getTransactions();
        assertThrows(UnsupportedOperationException.class, () -> history.add(new Transaction("DEPOSIT", 1_000_000)));
        assertThrows(UnsupportedOperationException.class, history::clear);
        assertEquals(1, salma.getTransactions().size());
    }
}
