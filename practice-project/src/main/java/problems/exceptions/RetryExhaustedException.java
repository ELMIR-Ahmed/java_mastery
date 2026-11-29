package problems.exceptions;

/**
 * Levée quand toutes les tentatives ont échoué. Fichier fourni : ne le modifiez pas.
 */
public class RetryExhaustedException extends RuntimeException {

    public RetryExhaustedException(String message, Throwable cause) {
        super(message, cause);
    }
}
