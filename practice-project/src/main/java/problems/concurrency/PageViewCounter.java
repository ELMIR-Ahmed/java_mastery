package problems.concurrency;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.LongAdder;

/**
 * Compte les pages vues d'un site. recordView est appelée en même temps par
 * des dizaines de threads (un par requête HTTP) : aucune vue ne doit être perdue.
 */
public class PageViewCounter {

    // TODO : déclarez les champs (pensez aux collections concurrentes)

    /**
     * Enregistre une vue.
     * @throws IllegalArgumentException si page est null ou vide
     */
    public void recordView(String page) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** @return le nombre de vues de la page (0 si jamais vue) */
    public long views(String page) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** @return le nombre total de vues, toutes pages confondues */
    public long totalViews() {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** @return les n pages les plus vues, de la plus vue à la moins vue ; à égalité, par ordre alphabétique */
    public List<String> topPages(int n) {
        // TODO : votre code ici
        throw new UnsupportedOperationException("À implémenter");
    }

    /** Affiche les résultats des exemples : comparez-les avec la sortie attendue sur la plateforme. */
    public static void main(String[] args) {
        PageViewCounter counter = new PageViewCounter();
        try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
            for (int i = 0; i < 30_000; i++) {
                String page = i % 3 == 0 ? "/produits" : "/accueil";
                pool.submit(() -> counter.recordView(page));
            }
        }
        System.out.println(counter.views("/accueil"));
        System.out.println(counter.views("/produits"));
        System.out.println(counter.totalViews());
        System.out.println(counter.topPages(1));
    }
}
