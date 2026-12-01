import { p, code, output, analogy, pitfall, tip, note, list, table, h, java } from '../blocks.js';

/** Module 15 — Conception, tests et écosystème Spring. */
export default {
  id: 'm15',
  number: 15,
  title: 'Conception, tests et écosystème Spring',
  summary: 'Les principes SOLID, les design patterns les plus demandés, les tests avec JUnit 5 et Mockito, puis l’essentiel de Spring, Spring Boot et Spring Data JPA pour un entretien junior.',
  duration: '2 h',
  sections: [
    {
      id: 's1',
      title: 'Les principes SOLID',
      blocks: [
        table(['Principe', 'Idée', 'Symptôme quand il est violé'], [
          ['**S** — Single Responsibility', 'une classe a une seule raison de changer', 'un `OrderService` de 2 000 lignes qui calcule, envoie des e-mails et génère des PDF'],
          ['**O** — Open/Closed', 'ouvert à l’extension, fermé à la modification', 'un `switch` sur le type à modifier à chaque nouveau moyen de paiement'],
          ['**L** — Liskov Substitution', 'une sous-classe doit pouvoir remplacer sa classe parente', 'une sous-classe qui lève `UnsupportedOperationException` sur une méthode héritée'],
          ['**I** — Interface Segregation', 'plusieurs petites interfaces plutôt qu’une grosse', 'des classes obligées d’implémenter des méthodes vides'],
          ['**D** — Dependency Inversion', 'dépendre d’abstractions, pas d’implémentations', '`new MySqlOrderRepository()` au milieu de la logique métier'],
        ]),
        code(java`
// Avant : le service crée ses dépendances (couplage fort, impossible à tester sans base de données)
public class OrderService {
    private final MySqlOrderRepository repository = new MySqlOrderRepository();
    private final SmtpMailer mailer = new SmtpMailer();
}

// Après : il reçoit des abstractions (D), chacune a une responsabilité (S)
public class OrderService {
    private final OrderRepository repository;          // interface
    private final Notifier notifier;                   // interface

    public OrderService(OrderRepository repository, Notifier notifier) {
        this.repository = repository;
        this.notifier = notifier;
    }
}`),
        analogy('L’inversion des dépendances, c’est la **prise électrique** : votre lampe dépend du format de la prise (l’abstraction), pas de la centrale qui produit l’électricité. On peut changer de fournisseur sans recâbler la maison, et brancher un faux courant pour tester la lampe.'),
        note('Cette plateforme applique elle-même ces principes : relisez `docs/ARCHITECTURE.md` dans le dépôt pour voir chaque principe appliqué à du code réel.'),
      ],
    },
    {
      id: 's2',
      title: 'Les design patterns les plus demandés',
      blocks: [
        table(['Pattern', 'Problème résolu', 'Exemple dans l’écosystème Java'], [
          ['**Singleton**', 'une seule instance partagée', 'les beans Spring (portée singleton par défaut) ; un `enum` à une constante'],
          ['**Factory**', 'cacher la logique de création', '`List.of()`, `PaymentProcessorFactory.forCountry("MA")`'],
          ['**Builder**', 'construire un objet à nombreux paramètres', '`HttpRequest.newBuilder()`, Lombok `@Builder`'],
          ['**Strategy**', 'choisir un algorithme à l’exécution', '`Comparator`, les règles de frais de paiement'],
          ['**Observer**', 'prévenir des abonnés d’un événement', '`ApplicationEventPublisher` de Spring, listeners'],
          ['**Template Method**', 'algorithme fixe, étapes variables', '`JdbcTemplate`, la classe abstraite `DataImporter` du module 5'],
          ['**Decorator**', 'ajouter un comportement en enveloppant', '`BufferedReader(new FileReader(...))`'],
          ['**Adapter**', 'faire coopérer deux interfaces incompatibles', '`Arrays.asList`, un adaptateur vers l’API d’un prestataire'],
          ['**Proxy**', 'intercepter les appels', '`@Transactional` et `@Cacheable` de Spring'],
        ]),
        code(java`
// Strategy + Factory : un calcul de frais par pays, sans switch dans le code métier
public interface ShippingPolicy {
    BigDecimal cost(Cart cart);
}

public final class ShippingPolicies {
    private static final Map<String, ShippingPolicy> BY_COUNTRY = Map.of(
            "MA", cart -> cart.total().compareTo(new BigDecimal("500")) >= 0 ? BigDecimal.ZERO : new BigDecimal("30"),
            "FR", cart -> new BigDecimal("9.90"));

    private ShippingPolicies() { }

    public static ShippingPolicy forCountry(String country) {      // Factory
        ShippingPolicy policy = BY_COUNTRY.get(country);
        if (policy == null) throw new IllegalArgumentException("Pays non livré : " + country);
        return policy;
    }
}`),
        h('Le Singleton, et pourquoi s’en méfier'),
        code(java`
public enum IdGenerator {          // Singleton le plus sûr : thread-safe et résistant à la sérialisation
    INSTANCE;
    private final AtomicLong next = new AtomicLong();
    public long nextId() { return next.incrementAndGet(); }
}`),
        pitfall('Un Singleton « fait main » avec un champ `static` est un état global caché : il rend les tests difficiles et couple tout le code à une implémentation. Dans une application Spring, laissez le conteneur gérer l’instance unique et injectez-la.'),
      ],
    },
    {
      id: 's3',
      title: 'Tester avec JUnit 5 et Mockito',
      blocks: [
        p('Un test unitaire vérifie une petite unité de code, **isolée** de ses dépendances (base de données, réseau). On le structure en trois temps : **Arrange** (préparer), **Act** (agir), **Assert** (vérifier).'),
        code(java`
class OrderServiceTest {

    private final OrderRepository repository = mock(OrderRepository.class);   // Mockito : faux objet
    private final Notifier notifier = mock(Notifier.class);
    private final OrderService service = new OrderService(repository, notifier);

    @Test
    @DisplayName("Confirmer une commande payée envoie une notification")
    void confirmsPaidOrder() {
        // Arrange
        Order order = new Order("CMD-1", OrderStatus.PAID);
        when(repository.findById("CMD-1")).thenReturn(Optional.of(order));

        // Act
        service.confirm("CMD-1");

        // Assert
        verify(notifier).send(argThat(n -> n.orderId().equals("CMD-1")));
        verify(repository).save(order);
    }

    @Test
    void refusesUnknownOrder() {
        when(repository.findById("CMD-404")).thenReturn(Optional.empty());
        assertThrows(OrderNotFoundException.class, () -> service.confirm("CMD-404"));
        verifyNoInteractions(notifier);
    }

    @ParameterizedTest
    @CsvSource({"100, 0", "499.99, 30", "500, 0"})
    void shippingCostInMorocco(String total, String expected) {
        Cart cart = Cart.withTotal(new BigDecimal(total));
        assertEquals(new BigDecimal(expected), ShippingPolicies.forCountry("MA").cost(cart));
    }
}`),
        table(['Annotation JUnit 5', 'Rôle'], [
          ['`@Test`', 'méthode de test'],
          ['`@BeforeEach` / `@AfterEach`', 'avant / après chaque test'],
          ['`@BeforeAll` / `@AfterAll`', 'une fois pour la classe (méthode `static`)'],
          ['`@DisplayName`', 'nom lisible dans les rapports'],
          ['`@ParameterizedTest` + `@ValueSource` / `@CsvSource`', 'même test avec plusieurs jeux de données'],
          ['`@Disabled`', 'désactiver temporairement'],
        ]),
        output(`
        /\\        tests de bout en bout : peu nombreux, lents
       /  \\       tests d'intégration : base de données réelle, API
      /    \\      (Testcontainers, @SpringBootTest)
     /______\\     tests unitaires : nombreux, rapides, isolés`, 'La pyramide des tests'),
        tip('Le projet Maven de cette plateforme est lui-même un exemple de tests JUnit 5 : ouvrez une classe de test pour voir des `@DisplayName` explicites et des `assertThrows`.'),
        pitfall('Un mock remplace une **dépendance**, jamais la classe testée. Et trop de `verify` rend les tests fragiles : vérifiez les effets qui comptent pour le métier, pas chaque appel interne.'),
      ],
    },
    {
      id: 's4',
      title: 'Spring : inversion de contrôle et injection de dépendances',
      blocks: [
        p('Le cœur de Spring est un **conteneur IoC** (Inversion of Control) : au lieu que vos classes créent leurs dépendances avec `new`, le conteneur crée les objets (**beans**), les assemble et les injecte.'),
        code(java`
@Repository
public class JpaOrderRepository implements OrderRepository { /* ... */ }

@Service
public class OrderService {
    private final OrderRepository repository;
    private final Notifier notifier;

    // Injection par constructeur : la forme recommandée (@Autowired facultatif avec un seul constructeur)
    public OrderService(OrderRepository repository, Notifier notifier) {
        this.repository = repository;
        this.notifier = notifier;
    }
}

@Configuration
public class HttpConfig {
    @Bean                                         // déclarer un bean pour une classe qu'on ne possède pas
    public RestClient paymentClient(@Value("${'$'}{payment.url}") String url) {
        return RestClient.builder().baseUrl(url).build();
    }
}`),
        table(['Annotation', 'Rôle'], [
          ['`@Component`', 'bean générique détecté automatiquement'],
          ['`@Service`', 'logique métier'],
          ['`@Repository`', 'accès aux données (traduit aussi les exceptions SQL)'],
          ['`@Controller` / `@RestController`', 'couche web'],
          ['`@Configuration` + `@Bean`', 'déclaration explicite de beans'],
          ['`@Value`, `@ConfigurationProperties`', 'injection de configuration'],
        ]),
        list([
          'La portée par défaut d’un bean est **singleton** : une seule instance par conteneur, partagée par tous les threads. Il existe cinq autres portées (`prototype`, `request`, `session`, `application`, `websocket`), détaillées dans la section « Les portées et le cycle de vie des beans ».',
          'L’injection par **constructeur** permet des champs `final`, rend les dépendances visibles et facilite les tests (pas besoin de Spring pour instancier la classe).',
          'Si deux beans implémentent la même interface, on précise lequel injecter avec `@Primary` ou `@Qualifier`.',
        ]),
        analogy('Sans Spring, chaque classe fait ses courses elle-même. Avec Spring, c’est un **traiteur** : vous indiquez sur le bon de commande (le constructeur) ce dont vous avez besoin, et il vous livre des ingrédients déjà préparés.'),
      ],
    },
    {
      id: 's5',
      title: 'Spring Boot et les API REST',
      blocks: [
        p('**Spring Boot** simplifie le démarrage : des **starters** regroupent les dépendances (`spring-boot-starter-web`), l’**auto-configuration** crée les beans courants selon ce qui est présent sur le classpath, et un serveur Tomcat est embarqué dans le JAR.'),
        code(java`
@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService service;

    public OrderController(OrderService service) { this.service = service; }

    @GetMapping("/{id}")
    public OrderDto get(@PathVariable String id) {
        return service.find(id);                                   // sérialisé en JSON par Jackson
    }

    @PostMapping
    public ResponseEntity<OrderDto> create(@Valid @RequestBody CreateOrderRequest request) {
        OrderDto created = service.create(request);
        return ResponseEntity.created(URI.create("/api/orders/" + created.id())).body(created);   // 201
    }
}

public record CreateOrderRequest(@NotBlank String customerId, @NotEmpty List<@Valid LineRequest> lines) { }

@RestControllerAdvice
public class ApiErrors {
    @ExceptionHandler(OrderNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ProblemDetail notFound(OrderNotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }
}`),
        table(['Code HTTP', 'Quand'], [
          ['200 OK', 'lecture ou mise à jour réussie'],
          ['201 Created', 'ressource créée (avec l’en-tête `Location`)'],
          ['204 No Content', 'suppression réussie'],
          ['400 Bad Request', 'requête invalide (validation `@Valid` échouée)'],
          ['401 / 403', 'non authentifié / non autorisé'],
          ['404 Not Found', 'ressource inexistante'],
          ['409 Conflict', 'conflit d’état (commande déjà expédiée)'],
          ['500 Internal Server Error', 'erreur inattendue côté serveur'],
        ]),
        output(`
# src/main/resources/application.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/shop
    username: shop
  jpa:
    hibernate:
      ddl-auto: validate
server:
  port: 8080`, 'Configuration'),
        tip('Les profils (`application-dev.yml`, `application-prod.yml`, activés avec `spring.profiles.active`) séparent la configuration de chaque environnement. Les secrets (mots de passe) viennent de variables d’environnement, jamais du dépôt Git.'),
      ],
    },
    {
      id: 's6',
      title: 'Spring Data JPA',
      blocks: [
        p('**JPA** (Jakarta Persistence) associe des classes Java à des tables : c’est un **ORM** (Object-Relational Mapping). **Hibernate** en est l’implémentation la plus utilisée, et **Spring Data JPA** génère les repositories.'),
        code(java`
@Entity
@Table(name = "orders")
public class OrderEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;                                   // Long (wrapper) : null avant l'enregistrement

    @Column(nullable = false)
    private String customerId;

    @Enumerated(EnumType.STRING)                       // jamais ORDINAL (module 7)
    private OrderStatus status;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderLineEntity> lines = new ArrayList<>();

    protected OrderEntity() { }                         // constructeur sans argument exigé par JPA
}

public interface OrderRepository extends JpaRepository<OrderEntity, Long> {
    List<OrderEntity> findByCustomerIdAndStatus(String customerId, OrderStatus status);   // requête dérivée du nom

    @Query("select o from OrderEntity o join fetch o.lines where o.id = :id")
    Optional<OrderEntity> findWithLines(@Param("id") Long id);
}

@Service
public class CheckoutService {
    @Transactional                                     // tout ou rien, annulé si une RuntimeException est levée
    public void checkout(Long orderId) { /* ... */ }
}`),
        h('Le problème N+1'),
        code(java`
List<OrderEntity> orders = repository.findAll();          // 1 requête pour 100 commandes
for (OrderEntity order : orders) {
    order.getLines().size();                               // + 1 requête PAR commande (chargement paresseux)
}                                                          // = 101 requêtes au lieu d'une ou deux`),
        p('Les collections `@OneToMany` sont chargées **paresseusement** (lazy) par défaut : Hibernate n’interroge la base qu’au premier accès. Dans une boucle, cela déclenche une requête par élément. Corrections : `join fetch` dans la requête, `@EntityGraph`, ou une projection vers un DTO.'),
        pitfall('`@Transactional` fonctionne grâce à un **proxy** : appeler une méthode `@Transactional` depuis une autre méthode de la **même** classe (`this.checkout()`) contourne le proxy, et aucune transaction n’est ouverte. C’est une question d’entretien classique.'),
        note('Pour `equals()` et `hashCode()` d’une entité JPA, l’identifiant généré est `null` avant l’enregistrement : on s’appuie plutôt sur un identifiant métier (numéro de commande) ou on compare l’identifiant seulement s’il n’est pas `null`.'),
      ],
    },
    {
      id: 's8',
      title: 'Les portées et le cycle de vie des beans',
      blocks: [
        p('La **portée** (scope) d’un bean décide **combien d’instances** Spring crée et **combien de temps** elles vivent. Il en existe six. Les deux premières existent dans toute application Spring ; les quatre autres seulement dans une application web.'),
        table(['Portée', 'Nombre d’instances', 'Durée de vie', 'Exemple d’usage'], [
          ['`singleton` (par défaut)', 'une seule par conteneur Spring', 'toute la vie de l’application', 'services, repositories, contrôleurs, clients HTTP'],
          ['`prototype`', 'une **nouvelle** à chaque injection ou à chaque `getBean()`', 'Spring la crée puis ne s’en occupe plus (pas d’appel de destruction)', 'objet avec un état propre à un traitement : générateur de rapport, panier de calcul'],
          ['`request`', 'une par requête HTTP', 'jusqu’à la fin de la requête', 'contexte de la requête : identifiant de corrélation, utilisateur courant'],
          ['`session`', 'une par session HTTP', 'jusqu’à l’expiration de la session', 'panier d’un site sans base de données, préférences de l’utilisateur connecté'],
          ['`application`', 'une par `ServletContext`', 'toute la vie de l’application web', 'données partagées par toute l’application web (proche du singleton)'],
          ['`websocket`', 'une par session WebSocket', 'jusqu’à la fermeture de la connexion', 'état d’une conversation en temps réel'],
        ]),
        code(java`
@Component                                   // singleton : une seule instance partagée
public class TaxCalculator { }

@Component
@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE)   // ou @Scope("prototype")
public class ReportBuilder {
    private final List<String> lines = new ArrayList<>();   // état propre à CHAQUE rapport
    public ReportBuilder addLine(String line) { lines.add(line); return this; }
}

@Component
@RequestScope                                // équivalent de @Scope(value = "request", proxyMode = TARGET_CLASS)
public class RequestContext {
    private String correlationId;            // une valeur par requête HTTP
}

@Component
@SessionScope
public class ShoppingCart {
    private final List<CartItem> items = new ArrayList<>();   // un panier par utilisateur connecté
}`, 'Déclarer une portée'),
        analogy('Un bean **singleton** est la **machine à café** de l’entreprise : une seule, utilisée par tout le monde. Un bean **prototype** est un **gobelet jetable** : chacun en prend un neuf. Un bean **request** est le **ticket** d’une commande : il n’existe que le temps de la commande. Un bean **session** est le **casier** d’un salarié : il le garde tant qu’il est dans l’entreprise.'),
        h('Le piège : un prototype injecté dans un singleton'),
        p('L’injection n’a lieu qu’**une seule fois**, à la création du singleton. Si un singleton reçoit un bean prototype par son constructeur, il garde **toujours le même** objet : le prototype se comporte alors comme un singleton, avec un état partagé par toutes les requêtes.'),
        code(java`
@Service
public class InvoiceService {
    private final ReportBuilder builder;              // PIÈGE : un seul ReportBuilder pour toujours

    public InvoiceService(ReportBuilder builder) { this.builder = builder; }
}

@Service
public class FixedInvoiceService {
    private final ObjectProvider<ReportBuilder> builders;   // fournit une NOUVELLE instance à la demande

    public FixedInvoiceService(ObjectProvider<ReportBuilder> builders) { this.builders = builders; }

    public Report generate(Invoice invoice) {
        ReportBuilder builder = builders.getObject();       // nouvelle instance à chaque appel
        return builder.addLine(invoice.number()).build();
    }
}`),
        p('Le même problème existe avec un bean `request` ou `session` injecté dans un singleton. Spring le résout en injectant un **proxy** : un objet intermédiaire qui, à chaque appel, retrouve la vraie instance de la requête ou de la session en cours. C’est ce que font `@RequestScope` et `@SessionScope` automatiquement (`proxyMode = TARGET_CLASS`).'),
        pitfall('Un bean singleton est partagé par **tous les threads** qui traitent des requêtes en parallèle. Un champ mutable dans un service singleton (`private User currentUser;`) est une **condition de course** : deux utilisateurs peuvent voir les données l’un de l’autre. Un singleton doit être **sans état**, ou ne contenir que des dépendances et des données immuables.'),
        h('Le cycle de vie d’un bean'),
        list([
          '**1. Instanciation** : Spring appelle le constructeur et injecte les dépendances qu’il demande.',
          '**2. Injection** des champs et setters annotés (`@Autowired`, `@Value`), si on en utilise.',
          '**3. Méthodes « Aware »** : si le bean implémente `BeanNameAware`, `ApplicationContextAware`…, Spring lui donne ces informations.',
          '**4. Post-traitement avant initialisation** : les `BeanPostProcessor` peuvent modifier le bean ; c’est là que Spring crée les **proxys** pour `@Transactional`, `@Async` ou `@Cacheable`.',
          '**5. Initialisation** : méthode `@PostConstruct`, puis `afterPropertiesSet()` (`InitializingBean`), puis la méthode `initMethod` déclarée dans `@Bean`.',
          '**6. Utilisation** : le bean sert les requêtes.',
          '**7. Destruction** (à l’arrêt du conteneur, singletons seulement) : `@PreDestroy`, puis `destroy()` (`DisposableBean`), puis `destroyMethod`.',
        ]),
        code(java`
@Component
public class ExchangeRateCache {
    private final ExchangeRateClient client;
    private Map<String, BigDecimal> rates = Map.of();

    public ExchangeRateCache(ExchangeRateClient client) {   // étape 1 : construction et injection
        this.client = client;
    }

    @PostConstruct                                            // étape 5 : les dépendances sont prêtes
    void warmUp() {
        rates = client.fetchAll();                            // remplir le cache au démarrage
    }

    @PreDestroy                                               // étape 7 : arrêt propre
    void close() {
        client.disconnect();
    }
}`),
        tip('On utilise `@PostConstruct` plutôt que le constructeur pour un traitement qui a besoin que le bean soit **complètement** prêt (proxys compris), et `@PreDestroy` pour libérer des ressources : connexions, threads, fichiers. Attention : Spring n’appelle **pas** `@PreDestroy` sur les beans `prototype`.'),
        h('Choisir entre plusieurs beans du même type'),
        code(java`
public interface PaymentGateway { Receipt charge(Payment payment); }

@Component @Primary                     // choisi par défaut quand plusieurs candidats existent
public class StripeGateway implements PaymentGateway { }

@Component("cmiGateway")                // nom explicite du bean
public class CmiGateway implements PaymentGateway { }

@Service
public class CheckoutService {
    public CheckoutService(PaymentGateway defaultGateway,                             // StripeGateway (@Primary)
                           @Qualifier("cmiGateway") PaymentGateway localGateway,      // CmiGateway
                           List<PaymentGateway> allGateways) { }                      // les deux
}`),
        p('Sans `@Primary` ni `@Qualifier`, Spring refuse de démarrer avec une `NoUniqueBeanDefinitionException`. Injecter une `List<PaymentGateway>` ou une `Map<String, PaymentGateway>` (clé = nom du bean) récupère toutes les implémentations : c’est la base du pattern Strategy avec Spring.'),
      ],
    },
    {
      id: 's9',
      title: 'Concevoir une API REST propre',
      blocks: [
        table(['Méthode HTTP', 'Rôle', 'Sûre (sans effet)', 'Idempotente', 'Exemple'], [
          ['`GET`', 'lire', 'oui', 'oui', '`GET /api/orders/42`'],
          ['`POST`', 'créer, ou déclencher une action', 'non', '**non** : deux appels créent deux commandes', '`POST /api/orders`'],
          ['`PUT`', 'remplacer entièrement une ressource', 'non', 'oui', '`PUT /api/customers/7`'],
          ['`PATCH`', 'modifier partiellement', 'non', 'pas forcément', '`PATCH /api/orders/42` avec `{"status": "CANCELLED"}`'],
          ['`DELETE`', 'supprimer', 'non', 'oui : supprimer deux fois laisse le même état', '`DELETE /api/cart/items/3`'],
        ]),
        p('**Idempotente** signifie que répéter la même requête produit le même état final. C’est essentiel quand le réseau coupe : un client peut renvoyer un `PUT` sans risque, pas un `POST` (d’où les clés d’idempotence utilisées par les API de paiement).'),
        list([
          '**Des noms, pas des verbes** dans les URL : `POST /api/orders` plutôt que `POST /api/createOrder`.',
          '**Le pluriel** pour les collections : `/api/orders`, `/api/orders/42`, `/api/orders/42/lines`.',
          '**La pagination** pour les listes : `GET /api/orders?page=0&size=20&sort=createdAt,desc` (Spring Data fournit `Pageable` et `Page<T>`).',
          '**Des DTO**, jamais les entités JPA directement : on contrôle les champs exposés et on évite les boucles de sérialisation.',
          '**Des erreurs structurées** : le format standard `ProblemDetail` (RFC 9457), avec `type`, `title`, `status`, `detail`.',
          '**Le versionnement** de l’API quand le contrat change : `/api/v2/orders` ou un en-tête.',
        ]),
        code(java`
@GetMapping
public Page<OrderSummaryDto> list(@RequestParam(required = false) OrderStatus status, Pageable pageable) {
    return service.search(status, pageable);           // ?status=PAID&page=0&size=20
}

@PatchMapping("/{id}/status")
public OrderDto changeStatus(@PathVariable String id, @Valid @RequestBody StatusChange change) {
    return service.changeStatus(id, change.status());
}

@DeleteMapping("/{id}")
@ResponseStatus(HttpStatus.NO_CONTENT)                // 204, sans corps
public void cancel(@PathVariable String id) {
    service.cancel(id);
}`),
        table(['Annotation', 'Lit…', 'Exemple'], [
          ['`@PathVariable`', 'un segment de l’URL', '`/orders/{id}`'],
          ['`@RequestParam`', 'un paramètre de requête', '`?status=PAID`'],
          ['`@RequestBody`', 'le corps JSON', 'création d’une commande'],
          ['`@RequestHeader`', 'un en-tête', '`Idempotency-Key`'],
          ['`@Valid`', 'déclenche la validation Bean Validation', '`@NotBlank`, `@Email`, `@Positive`, `@Size`'],
        ]),
        h('Sécuriser l’API'),
        p('**Spring Security** s’intercale avant les contrôleurs, sous forme de chaîne de filtres. Il distingue l’**authentification** (qui êtes-vous ? par session, jeton JWT ou OAuth2) et l’**autorisation** (avez-vous le droit ? par rôles et règles). Une configuration typique d’API : sans état (`SessionCreationPolicy.STATELESS`), jeton JWT dans l’en-tête `Authorization: Bearer …`, et règles par URL ou avec `@PreAuthorize("hasRole(\'ADMIN\')")` sur les méthodes.'),
      ],
    },
    {
      id: 's10',
      title: 'JPA en profondeur',
      blocks: [
        h('Les quatre états d’une entité'),
        table(['État', 'Signification', 'Comment on y arrive'], [
          ['**Transient** (nouvelle)', 'objet Java ordinaire, inconnu de JPA', '`new OrderEntity()`'],
          ['**Managed** (gérée)', 'suivie par le contexte de persistance : toute modification sera écrite en base au commit', '`persist()`, `save()` d’une nouvelle entité, ou entité lue dans une transaction'],
          ['**Detached** (détachée)', 'existait dans un contexte qui est fermé ; ses modifications ne sont plus suivies', 'fin de la transaction, `detach()`, entité renvoyée hors du service'],
          ['**Removed** (supprimée)', 'sera supprimée au commit', '`remove()`, `delete()`'],
        ]),
        code(java`
@Transactional
public void rename(Long customerId, String newName) {
    CustomerEntity customer = repository.findById(customerId).orElseThrow();   // état « managed »
    customer.setFullName(newName);       // aucun save() nécessaire :
}                                        // au commit, Hibernate détecte le changement (dirty checking) et fait l'UPDATE`),
        p('Ce mécanisme, le **dirty checking**, surprend souvent les débutants : une entité gérée modifiée dans une transaction est enregistrée automatiquement, même sans appel à `save()`.'),
        h('Le chargement des relations'),
        table(['Relation', 'Chargement par défaut', 'Conseil'], [
          ['`@ManyToOne`', '**EAGER** (immédiat)', 'passer en `LAZY` : `@ManyToOne(fetch = FetchType.LAZY)`'],
          ['`@OneToOne`', '**EAGER**', 'passer en `LAZY` quand c’est possible'],
          ['`@OneToMany`', '**LAZY** (au premier accès)', 'garder `LAZY` ; charger avec `join fetch` quand on en a besoin'],
          ['`@ManyToMany`', '**LAZY**', 'garder `LAZY`'],
        ]),
        pitfall('Accéder à une relation `LAZY` **après** la fin de la transaction (par exemple dans le contrôleur) lève une `LazyInitializationException` : la session Hibernate est fermée. Solutions : charger les données nécessaires dans le service (`join fetch`, `@EntityGraph`), ou renvoyer un DTO construit dans la transaction.'),
        h('Les cascades'),
        table(['Type', 'Effet sur les entités liées'], [
          ['`PERSIST`', 'enregistrer le parent enregistre aussi les enfants nouveaux'],
          ['`MERGE`', 'fusionner le parent fusionne les enfants'],
          ['`REMOVE`', 'supprimer le parent supprime les enfants'],
          ['`REFRESH`', 'recharger le parent recharge les enfants'],
          ['`DETACH`', 'détacher le parent détache les enfants'],
          ['`ALL`', 'toutes les opérations précédentes'],
        ]),
        p('`orphanRemoval = true` va plus loin : un enfant **retiré de la collection** du parent est supprimé de la base. On l’utilise pour une composition forte (les lignes d’une commande n’existent pas sans la commande), jamais pour une relation partagée (un client et ses commandes).'),
        h('@Transactional : propagation et annulation'),
        table(['Propagation', 'Comportement'], [
          ['`REQUIRED` (par défaut)', 'rejoint la transaction en cours, ou en crée une s’il n’y en a pas'],
          ['`REQUIRES_NEW`', 'suspend la transaction en cours et en ouvre une **nouvelle**, validée indépendamment (journal d’audit qui doit être écrit même si l’opération principale échoue)'],
          ['`SUPPORTS`', 'utilise la transaction s’il y en a une, sinon s’exécute sans'],
          ['`MANDATORY`', 'exige une transaction existante, sinon lève une exception'],
          ['`NOT_SUPPORTED`', 'suspend la transaction en cours et s’exécute sans'],
          ['`NEVER`', 'lève une exception si une transaction existe'],
          ['`NESTED`', 'point de sauvegarde dans la transaction en cours : annulation partielle possible'],
        ]),
        list([
          'Par défaut, la transaction est **annulée** pour une exception **unchecked** (`RuntimeException`, `Error`) et **validée** pour une exception **checked**. Pour annuler aussi sur une checked : `@Transactional(rollbackFor = IOException.class)`.',
          '`@Transactional(readOnly = true)` sur les méthodes de lecture : Hibernate saute le dirty checking, et certaines bases optimisent la requête.',
          'L’annotation n’agit que sur les méthodes **publiques** appelées **depuis un autre bean** (proxy, voir la section Spring Data JPA).',
          '`isolation` règle le niveau d’isolation de la base (module 14) : `READ_COMMITTED`, `REPEATABLE_READ`, `SERIALIZABLE`…',
        ]),
      ],
    },
    {
      id: 's11',
      title: 'Tester une application Spring',
      blocks: [
        table(['Type de test', 'Outil', 'Ce qui est chargé', 'Vitesse'], [
          ['Unitaire', 'JUnit 5 + Mockito', 'une seule classe, dépendances simulées', 'quelques millisecondes'],
          ['Tranche web', '`@WebMvcTest(OrderController.class)`', 'la couche web seulement (contrôleurs, validation, JSON) ; services remplacés par des `@MockitoBean`', 'rapide'],
          ['Tranche JPA', '`@DataJpaTest`', 'les repositories et une base (H2 en mémoire ou Testcontainers), chaque test annulé à la fin', 'moyen'],
          ['Intégration complète', '`@SpringBootTest`', 'toute l’application', 'lent'],
          ['Avec une vraie base', 'Testcontainers', 'un vrai PostgreSQL dans un conteneur Docker le temps des tests', 'lent mais fidèle'],
        ]),
        code(java`
@WebMvcTest(OrderController.class)
class OrderControllerTest {

    @Autowired MockMvc mvc;
    @MockitoBean OrderService service;          // Spring Boot 3.4+ (avant : @MockBean)

    @Test
    void returns404WhenOrderIsUnknown() throws Exception {
        when(service.find("CMD-404")).thenThrow(new OrderNotFoundException("CMD-404"));

        mvc.perform(get("/api/orders/CMD-404"))
           .andExpect(status().isNotFound())
           .andExpect(jsonPath("$.detail").value("Commande introuvable : CMD-404"));
    }

    @Test
    void rejectsInvalidRequest() throws Exception {
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content("{\"customerId\": \"\"}"))
           .andExpect(status().isBadRequest());
    }
}`),
        h('Mockito : au-delà de when et verify'),
        code(java`
// Capturer l'argument réellement envoyé à une dépendance
ArgumentCaptor<Notification> captor = ArgumentCaptor.forClass(Notification.class);
verify(notifier).send(captor.capture());
assertEquals("CMD-1", captor.getValue().orderId());

// Vérifier le nombre d'appels
verify(repository, times(1)).save(any());
verify(mailer, never()).send(any());

// Simuler une panne
when(gateway.charge(any())).thenThrow(new PaymentGatewayException("timeout", null));

// spy : un vrai objet dont on remplace une seule méthode
PriceService spy = spy(new PriceService());
doReturn(BigDecimal.TEN).when(spy).currentRate();`),
        tip('Testez le **comportement** visible (ce qui est renvoyé, ce qui est enregistré, ce qui est envoyé), pas l’implémentation interne. Un bon test reste vert quand on réorganise le code sans changer ce qu’il fait.'),
      ],
    },
    {
      id: 's7',
      title: 'Préparer l’entretien',
      blocks: [
        p('Les questions qui reviennent le plus souvent en entretien Java junior, avec le module où retrouver la réponse :'),
        table(['Question', 'Module'], [
          ['Différence entre JDK, JRE et JVM ?', '1'],
          ['`==` ou `equals()` ? Que se passe-t-il avec le String Pool ?', '3'],
          ['Pourquoi `String` est-elle immuable ? `StringBuilder` ou `StringBuffer` ?', '3'],
          ['Java passe-t-il par valeur ou par référence ?', '4'],
          ['Surcharge ou redéfinition ?', '4 et 5'],
          ['Classe abstraite ou interface ?', '5'],
          ['Contrat `equals`/`hashCode` ? Que se passe-t-il si on n’en redéfinit qu’un ?', '5'],
          ['Copie superficielle ou profonde ? Comment rendre une classe immuable ?', '6'],
          ['Qu’est-ce qu’un record ? une classe scellée ?', '7'],
          ['Pourquoi `Integer a = 128, b = 128; a == b` est faux ?', '8'],
          ['Comment fonctionne une `HashMap` ?', '9'],
          ['`ArrayList` ou `LinkedList` ?', '9'],
          ['`map` ou `flatMap` ? Que fait `groupingBy` ?', '10'],
          ['Checked ou unchecked ? À quoi sert try-with-resources ?', '11'],
          ['Pile ou tas ? Une fuite mémoire est-elle possible en Java ?', '12'],
          ['`volatile` ou `synchronized` ? Qu’est-ce qu’un deadlock ?', '13'],
          ['Pourquoi `PreparedStatement` ?', '14'],
          ['Qu’est-ce que l’injection de dépendances ? Le problème N+1 ?', '15'],
        ]),
        list([
          '**Expliquez à voix haute** : pour chaque question, entraînez-vous à répondre en deux minutes avec un exemple de code.',
          '**Codez sans IDE** de temps en temps : beaucoup d’entretiens se font sur un éditeur en ligne sans autocomplétion.',
          '**Parlez de vos choix** : en problem solving, annoncez votre approche et sa complexité avant de coder.',
          '**Montrez un projet** : une petite API Spring Boot avec tests, publiée sur GitHub, pèse plus qu’un diplôme de plus.',
        ]),
        tip('Passez l’examen de l’espace Évaluation plusieurs fois : les questions sont tirées au hasard dans tous les modules, et le score par module vous indique précisément quoi réviser.'),
      ],
    },
  ],
  keyPoints: [
    'SOLID : responsabilité unique, ouvert/fermé, substitution, interfaces fines, dépendre d’abstractions.',
    'Patterns clés : Singleton (enum ou bean Spring), Factory, Builder, Strategy, Observer, Template Method, Decorator, Proxy.',
    'Tests : Arrange, Act, Assert ; JUnit 5 et Mockito (`mock`, `when`, `verify`) ; pyramide des tests.',
    'Spring IoC : beans `@Component`, `@Service`, `@Repository` ; injection par constructeur ; portée singleton.',
    'Spring Boot : starters, auto-configuration, `@RestController`, `ResponseEntity`, `@Valid`, `@RestControllerAdvice`.',
    'JPA : `@Entity`, `JpaRepository`, requêtes dérivées, `@Transactional` (attention à l’auto-appel).',
    'Problème N+1 : chargement paresseux dans une boucle ; corrigé par `join fetch` ou `@EntityGraph`.',
    'Six portées : singleton (défaut), prototype, request, session, application, websocket ; un prototype injecté dans un singleton n’est créé qu’une fois (utiliser `ObjectProvider`).',
    'Cycle de vie : construction, injection, post-traitement (proxys), `@PostConstruct`, utilisation, `@PreDestroy`.',
    'HTTP : GET, PUT et DELETE sont idempotents, POST ne l’est pas ; DTO et `ProblemDetail` pour l’API.',
    'Entités : transient, managed, detached, removed ; dirty checking ; `@ManyToOne` est EAGER par défaut.',
    '`@Transactional` : propagation REQUIRED par défaut, annulation sur les exceptions unchecked seulement.',
  ],
  sources: [
    { label: 'Spring Framework — Documentation de référence (IoC Container)', url: 'https://docs.spring.io/spring-framework/reference/core/beans.html' },
    { label: 'Spring Boot — Documentation de référence', url: 'https://docs.spring.io/spring-boot/index.html' },
    { label: 'Spring Data JPA — Documentation de référence', url: 'https://docs.spring.io/spring-data/jpa/reference/' },
    { label: 'JUnit 5 — User Guide', url: 'https://junit.org/junit5/docs/current/user-guide/' },
    { label: 'Mockito — Documentation', url: 'https://site.mockito.org/' },
    { label: 'Robert C. Martin — Clean Architecture (Prentice Hall)', url: 'https://www.oreilly.com/library/view/clean-architecture-a/9780134494272/' },
  ],
};
