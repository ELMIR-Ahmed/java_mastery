import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 2 — Contrôle du flux d'exécution. */
export default {
  id: 'm02',
  number: 2,
  title: 'Contrôle de flux',
  summary: 'Conditions, switch classique et switch expression, boucles, break, continue et labels : écrire une logique de décision claire et sans piège.',
  duration: '1 h',
  sections: [
    {
      id: 's1',
      title: 'Conditions et clauses de garde',
      blocks: [
        p('L’instruction `if` exécute un bloc seulement si une condition **booléenne** est vraie. Contrairement au C, Java n’accepte pas un entier comme condition : `if (count)` ne compile pas.'),
        code(java`
public String accessLevel(User user) {
    if (user.isAdmin()) {
        return "FULL";
    } else if (user.hasRole("SUPPORT")) {
        return "READ_WRITE";
    } else {
        return "READ_ONLY";
    }
}`),
        h('Les clauses de garde (early return)'),
        p('Dans du code métier, les validations s’empilent vite et produisent des `if` imbriqués sur cinq niveaux. Une **clause de garde** traite chaque cas invalide tout de suite et sort de la méthode. Le cas normal reste à gauche, lisible.'),
        code(java`
// Difficile à lire : la logique utile est enfouie
public void ship(Order order) {
    if (order != null) {
        if (order.isPaid()) {
            if (!order.getItems().isEmpty()) {
                warehouse.prepare(order);
            }
        }
    }
}

// Avec des clauses de garde
public void ship(Order order) {
    if (order == null) throw new IllegalArgumentException("order est obligatoire");
    if (!order.isPaid()) throw new IllegalStateException("Commande non payée : " + order.getId());
    if (order.getItems().isEmpty()) return;   // rien à expédier

    warehouse.prepare(order);
}`),
        analogy('Le videur à l’entrée d’une salle de concert vérifie le billet, puis l’âge, puis le sac, et refuse l’entrée dès le premier problème. Il ne laisse pas entrer quelqu’un pour vérifier son billet au troisième étage.'),
        pitfall('`if (isEnabled = true)` **compile** : c’est une affectation, qui vaut toujours `true`. Le bloc s’exécute donc toujours. Avec un `int`, `if (count = 5)` ne compile pas, car le résultat n’est pas un booléen. Écrivez simplement `if (isEnabled)`.'),
        pitfall('Sans accolades, seule la première instruction dépend du `if`. Un `else` se rattache toujours au `if` le plus proche. Mettez systématiquement des accolades : c’est la convention de presque toutes les équipes.'),
      ],
    },
    {
      id: 's2',
      title: 'Le switch classique',
      blocks: [
        p('`switch` compare une valeur à une liste de constantes. Il accepte les types `int`, `char`, `byte`, `short` (et leurs wrappers), `String` (depuis Java 7) et les `enum`. Il n’accepte **pas** `long`, `float`, `double` ni `boolean`.'),
        code(java`
public String statusCategory(int httpStatus) {
    String category;
    switch (httpStatus / 100) {
        case 2:
            category = "Succès";
            break;
        case 3:
            category = "Redirection";
            break;
        case 4:
            category = "Erreur client";
            break;
        case 5:
            category = "Erreur serveur";
            break;
        default:
            category = "Inconnu";
    }
    return category;
}`),
        h('Le fall-through : la source de bugs n° 1'),
        p('Sans `break`, l’exécution **continue dans les `case` suivants**, sans revérifier leur condition. C’est le comportement hérité du C.'),
        code(java`
String role = "EDITOR";
switch (role) {
    case "ADMIN":
        System.out.println("Gérer les utilisateurs");
    case "EDITOR":
        System.out.println("Publier des articles");
    case "VIEWER":
        System.out.println("Lire des articles");
        break;
    default:
        System.out.println("Aucun droit");
}`),
        output(`
Publier des articles
Lire des articles`),
        p('Ici le fall-through est **voulu** : chaque rôle cumule les droits des rôles inférieurs. Mais la plupart du temps, il s’agit d’un `break` oublié. Si vous l’utilisez volontairement, ajoutez un commentaire `// fall-through` pour le signaler.'),
        analogy('Un `switch` classique ressemble à un toboggan à plusieurs entrées : on entre à l’étage du `case` correspondant, puis on glisse jusqu’en bas, à moins qu’un `break` ne nous fasse sortir.'),
        pitfall('Les valeurs des `case` doivent être des **constantes connues à la compilation**, sans doublon. Un `switch` sur une `String` `null` lève une `NullPointerException` (sauf avec `case null`, en Java 21).'),
      ],
    },
    {
      id: 's3',
      title: 'Le switch expression (Java 14+)',
      blocks: [
        p('Java 14 a introduit une nouvelle forme : le **switch expression**. Il utilise des flèches `->`, **renvoie une valeur** et **n’a pas de fall-through**. C’est la forme à privilégier dans le code moderne.'),
        code(java`
public String statusCategory(int httpStatus) {
    return switch (httpStatus / 100) {
        case 2 -> "Succès";
        case 3 -> "Redirection";
        case 4 -> "Erreur client";
        case 5 -> "Erreur serveur";
        default -> "Inconnu";
    };
}`),
        h('Plusieurs valeurs et blocs de code'),
        code(java`
enum OrderStatus { CREATED, PAID, SHIPPED, DELIVERED, CANCELLED, REFUNDED }

int remainingSteps = switch (status) {
    case CREATED -> 3;
    case PAID -> 2;
    case SHIPPED -> 1;
    case DELIVERED, CANCELLED, REFUNDED -> 0;   // plusieurs valeurs sur une ligne
};

String notification = switch (status) {
    case SHIPPED -> {
        String tracking = trackingService.numberFor(orderId);
        yield "Votre colis est en route, suivi : " + tracking;   // yield renvoie la valeur d'un bloc
    }
    case CANCELLED -> "Votre commande a été annulée.";
    default -> "Merci pour votre commande.";
};`),
        h('Exhaustivité'),
        p('Un switch expression doit couvrir **tous les cas possibles**. Avec un `enum` dont toutes les constantes sont listées, le `default` est inutile : si quelqu’un ajoute une constante `RETURNED`, le compilateur signalera chaque switch à mettre à jour. C’est une sécurité précieuse.'),
        table(['', 'switch classique', 'switch expression'], [
          ['Syntaxe', '`case X:`', '`case X ->`'],
          ['Renvoie une valeur', 'non (instruction)', 'oui'],
          ['Fall-through', 'oui, sans `break`', 'non'],
          ['Exhaustivité vérifiée', 'non', 'oui'],
          ['Valeur depuis un bloc', '—', '`yield`'],
        ]),
        note('Depuis Java 21, le switch accepte aussi des **motifs** : `case Integer i when i > 0 -> ...`, `case CardPayment card -> ...` et `case null -> ...`. Le module 7 (Java moderne) détaille le pattern matching.', 'Java moderne'),
        pitfall('On peut aussi utiliser la flèche dans un switch « instruction » (sans renvoyer de valeur) : il n’y a alors pas de fall-through non plus. Et `yield` n’est valable que dans un switch expression, pas comme `return`.'),
      ],
    },
    {
      id: 's4',
      title: 'Les boucles',
      blocks: [
        table(['Boucle', 'Quand l’utiliser', 'Exemple réel'], [
          ['`for`', 'nombre d’itérations connu, besoin de l’index', 'parcourir des pages d’une API paginée'],
          ['`for-each`', 'parcourir tous les éléments d’un tableau ou d’une collection', 'calculer le total d’un panier'],
          ['`while`', 'répéter tant qu’une condition est vraie, éventuellement zéro fois', 'lire un fichier ligne par ligne'],
          ['`do-while`', 'exécuter au moins une fois, puis tester', 'réessayer un appel réseau'],
        ]),
        code(java`
// for : on a besoin de l'index (numéro de ligne dans un rapport)
for (int i = 0; i < lines.size(); i++) {
    System.out.println((i + 1) + ". " + lines.get(i));
}

// for-each : on veut juste chaque élément
long totalCents = 0;
for (CartItem item : cart.getItems()) {
    totalCents += item.getUnitPriceCents() * item.getQuantity();
}

// while : la condition est testée avant chaque tour
String line;
while ((line = reader.readLine()) != null) {
    parser.parse(line);
}

// do-while : le corps s'exécute au moins une fois
int attempt = 0;
boolean sent;
do {
    attempt++;
    sent = emailClient.trySend(message);
} while (!sent && attempt < 3);`),
        analogy('`while`, c’est vérifier qu’il reste du café avant de s’en servir une tasse. `do-while`, c’est goûter le plat d’abord, puis décider s’il faut rajouter du sel.'),
        pitfall('Modifier une collection pendant un `for-each` (par exemple `orders.remove(order)`) lève une `ConcurrentModificationException`. Utilisez `orders.removeIf(o -> o.isCancelled())` ou un `Iterator` (module 9).'),
        pitfall('Dans un `for-each`, la variable est une **copie** de chaque élément. Pour un tableau de primitifs, `for (int x : prices) x = 0;` ne modifie pas le tableau. Pour une liste d’objets, on peut modifier l’objet pointé, mais pas remplacer l’élément de la liste.'),
        h('Les trois parties du for sont facultatives'),
        code(java`
for (;;) {                 // boucle infinie, équivalente à while (true)
    Job job = queue.take();
    if (job.isPoisonPill()) break;
    job.run();
}

for (int i = 0, j = 10; i < j; i++, j--) { }   // plusieurs variables du même type`),
      ],
    },
    {
      id: 's5',
      title: 'break, continue et labels',
      blocks: [
        list([
          '`break` sort immédiatement de la boucle (ou du `switch`) la plus proche.',
          '`continue` passe directement au tour suivant de la boucle la plus proche.',
          'Un **label** permet de cibler une boucle extérieure : `break outer;` ou `continue outer;`.',
        ]),
        code(java`
// continue : ignorer les commandes annulées
for (Order order : orders) {
    if (order.isCancelled()) {
        continue;
    }
    invoiceService.generate(order);
}

// break : s'arrêter au premier serveur disponible
Server selected = null;
for (Server server : cluster) {
    if (server.isHealthy()) {
        selected = server;
        break;
    }
}`),
        h('Sortir de deux boucles imbriquées'),
        p('On cherche une place libre dans une salle de cinéma représentée par un tableau à deux dimensions. Un simple `break` ne sortirait que de la boucle intérieure.'),
        code(java`
int foundRow = -1, foundSeat = -1;
search:
for (int row = 0; row < seats.length; row++) {
    for (int seat = 0; seat < seats[row].length; seat++) {
        if (!seats[row][seat]) {
            foundRow = row;
            foundSeat = seat;
            break search;   // sort des DEUX boucles
        }
    }
}`),
        tip('Les labels sont rares en production. Souvent, extraire la recherche dans une méthode qui fait `return` dès qu’elle trouve est plus lisible : `Optional<Seat> findFirstFreeSeat()`.'),
      ],
    },
    {
      id: 's6',
      title: 'Écrire une logique de décision lisible',
      blocks: [
        p('En entretien, on vous demandera souvent de « nettoyer » un code plein de conditions. Voici les techniques que les recruteurs attendent.'),
        list([
          '**Clauses de garde** pour traiter les cas invalides en premier.',
          '**Switch expression** plutôt qu’une longue chaîne de `else if` sur une même valeur.',
          '**Extraire des méthodes** au nom explicite : `if (isEligibleForFreeShipping(cart))` se lit comme une phrase.',
          '**Éviter la négation double** : `if (!isNotValid)` est difficile à lire.',
          '**Remplacer un switch sur un type par du polymorphisme** quand chaque cas porte un comportement (module 5).',
        ]),
        code(java`
// Avant
if (cart.getTotalCents() >= 5_000 && !cart.containsOversizedItem() && customer.getCountry().equals("MA")) {
    shipping = 0;
}

// Après : la règle métier a un nom
if (isEligibleForFreeShipping(cart, customer)) {
    shipping = 0;
}

private boolean isEligibleForFreeShipping(Cart cart, Customer customer) {
    boolean bigEnough = cart.getTotalCents() >= FREE_SHIPPING_THRESHOLD_CENTS;
    boolean domestic = "MA".equals(customer.getCountry());
    return bigEnough && domestic && !cart.containsOversizedItem();
}`),
        tip('Écrire `"MA".equals(country)` plutôt que `country.equals("MA")` évite une `NullPointerException` si `country` est `null`.'),
      ],
    },
  ],
  keyPoints: [
    'Une condition `if` doit être un `boolean` ; `if (flag = true)` compile et vaut toujours vrai.',
    'Les clauses de garde rendent le code métier lisible.',
    'Le switch classique a du fall-through : un `break` oublié exécute les cas suivants.',
    'Le switch expression (`->`) renvoie une valeur, n’a pas de fall-through et vérifie l’exhaustivité.',
    '`yield` renvoie une valeur depuis un bloc de switch expression.',
    '`do-while` s’exécute au moins une fois ; `while` peut s’exécuter zéro fois.',
    'Ne modifiez pas une collection pendant un `for-each`.',
    '`break label;` sort de plusieurs boucles imbriquées.',
  ],
  sources: [
    { label: 'Oracle — Control Flow Statements (tutoriel officiel)', url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/flow.html' },
    { label: 'JEP 361 — Switch Expressions', url: 'https://openjdk.org/jeps/361' },
    { label: 'JEP 441 — Pattern Matching for switch', url: 'https://openjdk.org/jeps/441' },
    { label: 'Java Language Specification SE 21 — Chapitre 14, Blocks, Statements, and Patterns', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html' },
    { label: 'dev.java — Learn Java (site officiel)', url: 'https://dev.java/learn/' },
  ],
};
