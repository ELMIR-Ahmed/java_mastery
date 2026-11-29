package problems.exceptions;

/**
 * Exception métier CHECKED : une ligne du fichier d'import est invalide.
 * Le message a toujours la forme "Ligne <numéro> : <raison>", par exemple "Ligne 3 : e-mail invalide".
 */
public class InvalidLineException extends Exception {

    // TODO : déclarez les champs nécessaires

    public InvalidLineException(int lineNumber, String reason) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Variante qui conserve l'exception d'origine comme cause. */
    public InvalidLineException(int lineNumber, String reason, Throwable cause) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public int getLineNumber() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public String getReason() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }
}
