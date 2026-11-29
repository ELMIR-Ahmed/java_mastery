import { conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 15 — Conception, tests et écosystème Spring. */
export default [
  conceptQuestion('m15-e01', 'Chaque fois qu’on ajoute un moyen de paiement, il faut modifier ce `switch` dans `CheckoutService`. Quel principe SOLID est violé ?',
    ['Responsabilité unique', 'Ouvert/fermé', 'Substitution de Liskov', 'Ségrégation des interfaces'], 1,
    'Le principe ouvert/fermé demande qu’on puisse ajouter un comportement sans modifier le code existant. Une interface `PaymentMethod` avec une implémentation par moyen de paiement (pattern Strategy) le respecte.',
    java`
BigDecimal fee = switch (payment.type()) {
    case "CARD" -> amount.multiply(CARD_RATE);
    case "TRANSFER" -> BigDecimal.ZERO;
    default -> throw new IllegalArgumentException(payment.type());
};`),

  conceptQuestion('m15-e02', 'Pourquoi l’injection par constructeur est-elle recommandée dans Spring ?',
    ['Elle est plus rapide au démarrage', 'Elle permet des champs `final`, rend les dépendances explicites et facilite les tests sans Spring', 'Elle évite d’écrire des annotations', 'Elle permet d’injecter des champs `private` sans setter'], 1,
    'Avec un constructeur, l’objet est complet dès sa création, ses dépendances sont `final` et visibles, et un test unitaire peut l’instancier avec `new` en lui passant des mocks.'),

  conceptQuestion('m15-e03', 'Quelle est la portée par défaut d’un bean Spring ?',
    ['prototype : une instance à chaque injection', 'request : une instance par requête HTTP', 'singleton : une seule instance par conteneur', 'session : une instance par utilisateur'], 2,
    'Par défaut, chaque bean est un singleton partagé par tous les threads. C’est pourquoi un service ne doit pas stocker dans ses champs un état lié à une requête.'),

  conceptQuestion('m15-e04', 'Dans un même service, `placeOrder()` (sans annotation) appelle `this.saveAll()`, annotée `@Transactional`. Que se passe-t-il ?',
    ['`saveAll()` s’exécute dans une transaction', 'Aucune transaction n’est ouverte, car l’appel interne contourne le proxy Spring', 'Spring lève une exception au démarrage', 'Deux transactions sont ouvertes'], 1,
    '`@Transactional` est appliquée par un proxy qui enveloppe le bean. Un appel interne via `this` ne passe pas par ce proxy : l’annotation est ignorée. Il faut annoter la méthode appelée de l’extérieur, ou déplacer `saveAll()` dans un autre bean.'),

  conceptQuestion('m15-e05', 'Afficher 100 commandes et leurs lignes déclenche 101 requêtes SQL. Comment s’appelle ce problème et comment le corriger ?',
    ['Deadlock ; ajouter un index', 'Problème N+1 ; charger les lignes avec `join fetch` ou `@EntityGraph`', 'Injection SQL ; utiliser `PreparedStatement`', 'Fuite mémoire ; vider le cache Hibernate'], 1,
    'Les lignes sont chargées paresseusement : une requête pour les commandes, puis une par commande au premier accès à ses lignes. Un `join fetch` charge tout en une seule requête.'),

  conceptQuestion('m15-e06', 'Quel code HTTP une API REST doit-elle renvoyer après la création réussie d’une commande avec `POST /api/orders` ?',
    ['200 OK', '201 Created, avec l’en-tête Location', '204 No Content', '202 Accepted'], 1,
    '201 Created indique qu’une ressource a été créée ; l’en-tête `Location` donne son adresse (`/api/orders/CMD-42`). Avec Spring : `ResponseEntity.created(uri).body(dto)`.'),

  conceptQuestion('m15-e07', 'Dans un test de `OrderService`, laquelle de ces lignes configure correctement un mock Mockito du repository ?',
    ['`repository.findById("CMD-1") = Optional.of(order);`', '`when(repository.findById("CMD-1")).thenReturn(Optional.of(order));`', '`verify(repository.findById("CMD-1")).thenReturn(order);`', '`mock(repository).return(order);`'], 1,
    '`when(...).thenReturn(...)` définit la réponse du mock à un appel précis. `verify(mock).methode(...)` sert ensuite à vérifier qu’un appel a bien eu lieu.'),

  conceptQuestion('m15-e08', 'Quel design pattern illustre `new BufferedReader(new InputStreamReader(socket.getInputStream()))` ?',
    ['Singleton', 'Factory', 'Décorateur', 'Observer'], 2,
    'Chaque classe enveloppe la précédente en lui ajoutant un comportement (décodage des caractères, mise en tampon), tout en gardant la même famille d’interface : c’est le pattern Décorateur.'),

  trueFalse('m15-e09', 'Dans une entité JPA, `@Enumerated(EnumType.ORDINAL)` est le choix recommandé pour stocker un enum.', false,
    '`ORDINAL` stocke la position de la constante : ajouter une constante au milieu de l’enum corrompt toutes les données existantes. `EnumType.STRING` stocke le nom, bien plus robuste.'),
];
