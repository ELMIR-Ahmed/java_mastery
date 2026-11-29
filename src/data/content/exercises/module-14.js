import { outputQuestion, conceptQuestion, trueFalse } from './factory.js';
import { java } from '../blocks.js';

/** Exercices du module 14 — I/O, JDBC et modules. */
export default [
  outputQuestion('m14-e01', java`
Path report = Path.of("data", "exports").resolve("ventes.csv");
System.out.println(report.getFileName() + " " + report.getParent().getFileName());`,
  ['ventes.csv exports', 'ventes.csv data', 'data/exports/ventes.csv data', 'exports ventes.csv'], 0,
  '`resolve` ajoute un élément au chemin : data/exports/ventes.csv. `getFileName()` renvoie le dernier élément, et `getParent()` le chemin sans ce dernier élément.'),

  outputQuestion('m14-e02', java`
Path file = Files.createTempFile("report", ".csv");
Files.writeString(file, "client;montant\nC-1;120.00\n");
Files.write(file, List.of("C-2;80.00"), StandardOpenOption.APPEND);
System.out.println(Files.readAllLines(file).size());`,
  ['2', '3', '1', '4'], 1,
  '`writeString` écrit deux lignes ; `Files.write` avec `APPEND` en ajoute une troisième au lieu d’écraser le fichier. `readAllLines` renvoie une liste de trois lignes.'),

  outputQuestion('m14-e03', java`
System.out.println(Files.deleteIfExists(Path.of("fichier-qui-n-existe-pas-42.tmp")));`,
  ['true', 'false', 'Une NoSuchFileException est levée', 'Une IOException est levée'], 1,
  '`deleteIfExists` renvoie `false` quand il n’y a rien à supprimer. `Files.delete`, lui, lèverait une `NoSuchFileException`.'),

  conceptQuestion('m14-e04', 'Une recherche de clients construit sa requête ainsi : `"SELECT * FROM customers WHERE email = \'" + email + "\'"`. Quel est le problème et sa correction ?',
    ['Aucun problème si l’e-mail est validé côté client', 'Injection SQL : utiliser un `PreparedStatement` avec `?` et `setString`', 'Performance : utiliser un `StringBuilder`', 'Encodage : préciser UTF-8'], 1,
    'Concaténer une valeur reçue de l’utilisateur dans du SQL permet d’injecter du code SQL (`\' OR \'1\'=\'1`). Un `PreparedStatement` envoie la valeur séparément de la requête : elle n’est jamais interprétée comme du SQL.'),

  trueFalse('m14-e05', 'En JDBC, le premier paramètre d’un `PreparedStatement` et la première colonne d’un `ResultSet` ont l’index 0.', false,
    'JDBC numérote à partir de **1** : `setString(1, ...)`, `getString(1)`. Utiliser 0 lève une `SQLException`.'),

  conceptQuestion('m14-e06', 'Lequel de ces appels renvoie une ressource qu’il faut fermer explicitement (try-with-resources) ?',
    ['`Files.readAllLines(path)`', '`Files.readString(path)`', '`Files.lines(path)`', '`Path.of("a", "b")`'], 2,
    '`Files.lines` renvoie un `Stream` paresseux qui garde le fichier ouvert pendant la lecture. Sans fermeture, on fuit un descripteur de fichier. `readAllLines` et `readString` lisent tout et ferment le fichier eux-mêmes.'),

  conceptQuestion('m14-e07', 'Dans un virement, le débit réussit mais le crédit échoue. Quelle propriété des transactions garantit que le débit est annulé ?',
    ['La durabilité', 'L’isolation', 'L’atomicité', 'La cohérence'], 2,
    'L’atomicité garantit le « tout ou rien » : en cas d’échec, `rollback()` annule toutes les opérations de la transaction, y compris le débit déjà exécuté.'),

  trueFalse('m14-e08', 'Un champ déclaré `transient` n’est pas écrit lors de la sérialisation Java.', true,
    '`transient` exclut un champ de la sérialisation : à la désérialisation, il reçoit sa valeur par défaut (`null`, 0, `false`). On l’utilise pour les données sensibles ou recalculables.'),

  conceptQuestion('m14-e09', 'Dans un `module-info.java`, quelle directive autorise un framework comme Jackson à accéder par réflexion aux champs privés des classes d’un package ?',
    ['`exports`', '`requires`', '`opens`', '`uses`'], 2,
    '`exports` rend un package accessible au code qui l’utilise normalement. `opens` autorise en plus l’accès par **réflexion** profonde, y compris aux membres privés, dont ont besoin Jackson, Hibernate ou Spring.'),
];
