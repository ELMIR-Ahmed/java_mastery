package problems.jvm;

import java.util.ArrayList;
import java.util.List;

/**
 * Garde en mémoire les N derniers événements reçus (pour un écran « activité récente »),
 * sans jamais grossir : un tampon circulaire, au lieu d'une liste qui fuit.
 *
 * Règles :
 * - la capacité est strictement positive ;
 * - quand le tampon est plein, un nouvel événement remplace le plus ancien ;
 * - snapshot() renvoie les événements du plus ancien au plus récent, dans une nouvelle liste ;
 * - totalReceived() compte tous les événements reçus depuis la création ;
 * - un événement null est refusé (IllegalArgumentException).
 *
 * @param <T> type des événements
 */
public class RecentEvents<T> {

    // TODO : déclarez les champs (un tableau de taille fixe suffit)

    /** @throws IllegalArgumentException si capacity n'est pas strictement positive */
    public RecentEvents(int capacity) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public void add(T event) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public int size() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public int capacity() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public long totalReceived() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public List<T> snapshot() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        RecentEvents<String> activity = new RecentEvents<>(3);
        activity.add("connexion");
        activity.add("commande CMD-1");
        System.out.println(activity.snapshot());
        activity.add("paiement CMD-1");
        activity.add("expédition CMD-1");
        System.out.println(activity.snapshot());
        for (int i = 0; i < 1_000_000; i++) {
            activity.add("événement " + i);
        }
        System.out.println(activity.size() + " " + activity.totalReceived());
    }
}
