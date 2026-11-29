package problems.collections;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Un cache LRU (Least Recently Used) générique, comme ceux qui gardent en mémoire
 * les profils utilisateurs ou les réponses d'API les plus demandés.
 *
 * Règles :
 * - la capacité est strictement positive ;
 * - get et put rendent la clé « la plus récemment utilisée » ;
 * - quand put ajoute une nouvelle clé alors que le cache est plein, la clé la moins récemment utilisée est retirée ;
 * - put sur une clé existante remplace sa valeur sans rien retirer ;
 * - keys() renvoie les clés de la moins récente à la plus récente.
 *
 * @param <K> type des clés
 * @param <V> type des valeurs
 */
public class LruCache<K, V> {

    // TODO : déclarez les champs (une LinkedHashMap est une excellente base)

    /** @throws IllegalArgumentException si capacity n'est pas strictement positive */
    public LruCache(int capacity) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public Optional<V> get(K key) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public void put(K key, V value) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public int size() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    public List<K> keys() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        LruCache<String, String> profiles = new LruCache<>(2);
        profiles.put("u1", "Salma");
        profiles.put("u2", "Omar");
        profiles.get("u1");
        profiles.put("u3", "Yassine");
        System.out.println(profiles.keys());
        System.out.println(profiles.get("u2").isPresent());
        profiles.put("u1", "Salma I.");
        System.out.println(profiles.get("u1").orElse("?") + " " + profiles.size());
    }
}
