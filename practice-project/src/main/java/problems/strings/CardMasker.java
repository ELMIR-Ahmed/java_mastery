package problems.strings;

/**
 * Masque un numéro de carte bancaire avant de l'afficher ou de l'écrire dans un log (exigence PCI DSS).
 */
public final class CardMasker {

    private CardMasker() {
        // classe utilitaire : pas d'instance
    }

    /**
     * @param cardNumber numéro de carte, avec ou sans séparateurs
     * @return le numéro où chaque chiffre est remplacé par '*', sauf les 4 derniers ; les séparateurs sont conservés
     * @throws IllegalArgumentException si cardNumber vaut null ou contient moins de 4 chiffres
     */
    public static String mask(String cardNumber) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        System.out.println(mask("4970 1012 3456 7890"));
        System.out.println(mask("4970101234567890"));
        System.out.println(mask("5500-0000-0000-0004"));
        System.out.println(mask("1234"));
    }
}
