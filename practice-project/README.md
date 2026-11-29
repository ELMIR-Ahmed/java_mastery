# Java Interview Practice

Projet d'entraînement de la plateforme **Java Mastery** : des problèmes d'entretien Java,
chacun avec un squelette à compléter et des tests JUnit 5 déjà écrits.
Vos tests passent au vert : le problème est résolu.

## Prérequis

- **JDK 21** ou plus récent (`java -version`)
- **Maven 3.9+** (`mvn -version`), ou un IDE qui l'intègre : IntelliJ IDEA, VS Code (Extension Pack for Java) ou Eclipse
- Une connexion internet au **premier** lancement, pour que Maven télécharge JUnit

## Démarrer

1. Ouvrez le dossier `java-interview-practice` dans votre IDE comme projet Maven.
2. Choisissez un problème sur la plateforme et lisez l'énoncé.
3. Complétez les fichiers indiqués dans `src/main/java` : remplacez chaque
   `throw new UnsupportedOperationException("À implémenter");` par votre code.
4. Lancez les tests du problème.

## Lancer les tests

```bash
# Les tests d'un seul problème
mvn test -Dtest=AnagramTest

# Tous les tests : le résumé indique combien de tests passent au total
mvn test
```

Dans un IDE, cliquez simplement sur le bouton ▶ à côté de la classe de test.

Un test en échec affiche la valeur attendue et la valeur obtenue : lisez le nom du test
(`@DisplayName`), il décrit la règle à respecter.

## Vérifier la sortie sur la plateforme

Chaque problème a une méthode `main` qui affiche les résultats des exemples.
Lancez-la depuis votre IDE, copiez la sortie de la console et collez-la dans l'onglet
« Vérifier ma sortie » du problème sur la plateforme.

## Les problèmes

| N° | Problème | Niveau | Fichiers à compléter | Tests |
|----|----------|--------|----------------------|-------|
| P01 | Classer les codes HTTP | facile | `HttpStatusClassifier.java` | `HttpStatusClassifierTest` |
| P02 | Afficher une taille de fichier | facile | `ByteFormatter.java` | `ByteFormatterTest` |
| P03 | Expiration d’un jeton de session | facile | `SessionExpiry.java` | `SessionExpiryTest` |
| P04 | Détecter des anagrammes | facile | `Anagram.java` | `AnagramTest` |
| P05 | Générer un slug d’URL | moyen | `SlugGenerator.java` | `SlugGeneratorTest` |
| P06 | Compression RLE | moyen | `RunLengthEncoder.java` | `RunLengthEncoderTest` |
| P07 | Masquer un numéro de carte | facile | `CardMasker.java` | `CardMaskerTest` |
| P08 | Analyser une ligne de log | moyen | `LogLineParser.java` | `LogLineParserTest` |
| P09 | Renouvellement d’abonnement | moyen | `SubscriptionRenewal.java` | `SubscriptionRenewalTest` |
| P10 | Remise sur facture sans effet de bord | moyen | `DiscountService.java` | `DiscountServiceTest` |
| P11 | Frais des moyens de paiement | moyen | `CardPayment.java`, `BankTransfer.java`, `MobileWallet.java`, `FeeCalculator.java` | `PaymentFeesTest` |
| P12 | Compte bancaire encapsulé | moyen | `BankAccount.java` | `BankAccountTest` |
| P13 | Égalité des utilisateurs | facile | `User.java` | `UserTest` |
| P14 | Commande immuable | moyen | `Order.java` | `OrderTest` |
| P15 | Objet valeur Money | moyen | `Money.java` | `MoneyTest` |
| P16 | Événements de paiement scellés | moyen | `PaymentLedger.java` | `PaymentLedgerTest` |
| P17 | Paramètres de requête HTTP | facile | `RequestParams.java` | `RequestParamsTest` |
| P18 | Endpoints les plus appelés | moyen | `AccessLogAnalyzer.java` | `AccessLogAnalyzerTest` |
| P19 | Cache LRU générique | moyen | `LruCache.java` | `LruCacheTest` |
| P20 | Pagination générique | facile | `Pagination.java` | `PaginationTest` |
| P21 | Rapport de ventes avec les Streams | moyen | `SalesReport.java` | `SalesReportTest` |
| P22 | Politique de mots de passe | moyen | `PasswordPolicy.java` | `PasswordPolicyTest` |
| P23 | Import de clients avec exceptions métier | moyen | `CustomerImporter.java`, `InvalidLineException.java` | `CustomerImporterTest` |
| P24 | Nouvelles tentatives et exceptions supprimées | moyen | `RetryPolicy.java` | `RetryPolicyTest` |
| P25 | Tampon circulaire sans fuite mémoire | facile | `RecentEvents.java` | `RecentEventsTest` |
| P26 | Compteur de vues thread-safe | moyen | `PageViewCounter.java` | `PageViewCounterTest` |
| P27 | Devis de transporteurs en parallèle | moyen | `ShippingQuotes.java` | `ShippingQuotesTest` |
| P28 | Export CSV pour la comptabilité | moyen | `CsvSalesExporter.java` | `CsvSalesExporterTest` |
| P29 | Service de notification découplé | moyen | `NotificationService.java` | `NotificationServiceTest` |

## Règles du jeu

- Ne modifiez pas les tests ni les fichiers marqués « Fichier fourni ».
- Vous pouvez ajouter des méthodes privées et des imports.
- Essayez d'abord seul, puis utilisez les indices de la plateforme, et seulement ensuite la solution.

Bon entraînement !
