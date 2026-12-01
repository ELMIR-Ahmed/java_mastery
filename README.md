# Java Mastery

**Plateforme de révision Java pour préparer les entretiens techniques** : un cours détaillé, des exercices corrigés, une évaluation chronométrée et des problèmes à résoudre dans votre IDE avec de vrais tests JUnit.

L’application est **100 % statique** : aucun serveur, aucune base de données, aucun compte. Elle s’héberge gratuitement sur GitHub Pages, et la progression de chaque étudiant est enregistrée dans son propre navigateur.

![Tableau de bord](assets/screenshots/dashboard.png)

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Captures d’écran](#captures-décran)
- [Démarrage rapide](#démarrage-rapide)
- [Déployer sur GitHub Pages](#déployer-sur-github-pages)
- [Architecture](#architecture)
- [Structure du projet](#structure-du-projet)
- [Tests et vérifications](#tests-et-vérifications)
- [Le projet Maven d’entraînement](#le-projet-maven-dentraînement)
- [Contribuer au contenu](#contribuer-au-contenu)
- [Feuille de route](#feuille-de-route)
- [Sources](#sources)
- [Licence](#licence)

---

## Fonctionnalités

| Espace | Ce qu’il contient |
|---|---|
| **Profil** | Saisie du prénom et du nom au premier lancement, avec validation. Modification à tout moment. |
| **Tableau de bord** | Avancement global, progression par module présentée comme un pipeline de build, prochaine section à lire, modules à retravailler, derniers examens. |
| **Cours** | Modules détaillés (8 à 11 sections chacun) : explications approfondies, tableaux comparatifs complets, analogies, exemples tirés de vrais projets (e-commerce, banque, logs, API…), pièges d’entretien, points clés et liens vers la documentation officielle. Recherche par mot-clé. |
| **Exercices** | Questions « que va afficher ce code ? », concepts et vrai ou faux. Après validation, une **analyse de chaque réponse** explique pourquoi elle est juste ou fausse, et quel raisonnement mène à l’erreur. Chaque extrait de code a été **exécuté avec JShell** pour garantir la réponse. |
| **Évaluation** | Examen de 30 questions tirées au hasard dans les 15 modules, chronométré (35 minutes), avec un score par module, une correction détaillée et un historique. |
| **Problem solving** | Problèmes au format HackerRank : énoncé, exemples, contraintes, indices progressifs, éditeur de code avec coloration, vérification de la sortie ligne par ligne et solution commentée. |
| **Projet Maven** | Un projet téléchargeable qui contient tous les problèmes, avec des squelettes à compléter et des **tests JUnit 5 déjà écrits**. |
| **Progression** | Enregistrée automatiquement dans le navigateur. Export et import d’une sauvegarde JSON, réinitialisation complète. |

Contenu actuel : **15 modules**, **141 exercices** et **29 problèmes**, du langage de base jusqu’à Spring Boot, en passant par Java moderne (records, sealed, pattern matching, virtual threads).

---

## Captures d’écran

| Accueil et profil | Cours |
|---|---|
| ![Accueil](assets/screenshots/onboarding.png) | ![Module du cours](assets/screenshots/course-module.png) |

| Exercices | Évaluation |
|---|---|
| ![Exercices](assets/screenshots/exercises.png) | ![Évaluation](assets/screenshots/exam.png) |

| Liste des problèmes | Éditeur de code |
|---|---|
| ![Problèmes](assets/screenshots/problems.png) | ![Éditeur](assets/screenshots/problem-editor.png) |

| Vérification de la sortie | Version mobile |
|---|---|
| ![Vérification](assets/screenshots/problem-verify.png) | <img src="assets/screenshots/mobile-dashboard.png" alt="Tableau de bord sur mobile" width="280"> |

---

## Démarrage rapide

L’application utilise des **modules JavaScript (ES modules)**. Les navigateurs refusent de les charger depuis un fichier ouvert en double-cliquant (`file://`) : il faut un petit serveur local.

```bash
git clone https://github.com/<votre-compte>/java-mastery.git
cd java-mastery

# Au choix :
npx serve .                 # Node.js
python3 -m http.server 8080 # Python
```

Ouvrez ensuite l’adresse affichée (par exemple `http://localhost:8080`).

Avec VS Code, l’extension **Live Server** fait la même chose : clic droit sur `index.html`, puis « Open with Live Server ».

Aucune installation de dépendances n’est nécessaire : le projet n’en a pas.

---

## Déployer sur GitHub Pages

1. Créez un dépôt sur GitHub et poussez le contenu de ce dossier.
2. Dans le dépôt : **Settings → Pages**.
3. Dans « Build and deployment », choisissez **Deploy from a branch**, la branche `main` et le dossier `/ (root)`.
4. Après une minute, le site est disponible à l’adresse `https://<votre-compte>.github.io/java-mastery/`.

Partagez ce lien avec vos collègues : chacun aura sa propre progression, enregistrée dans son navigateur.

Autres hébergements possibles : Netlify (glisser-déposer le dossier sur [app.netlify.com/drop](https://app.netlify.com/drop)), le serveur web de votre école, ou tout hébergement de fichiers statiques.

---

## Architecture

Le code suit une **architecture en couches** inspirée de la Clean Architecture, sans framework.

```mermaid
flowchart LR
    subgraph UI["Interface (src/ui)"]
        V[Vues] --> C[Composants]
    end
    subgraph Domain["Logique métier (src/domain)"]
        S[Services] --> E[Entités]
        S --> P[Ports : contrats]
    end
    subgraph Data["Données (src/data)"]
        R[Repositories] --> G[StorageGateway]
        G --> LS[(localStorage)]
        CT[Contenu pédagogique]
    end
    APP[app/main.js : composition] --> UI
    APP --> Domain
    APP --> Data
    UI --> S
    R -. implémente .-> P
    CT -. implémente .-> P
```

**Règle de dépendance** : l’interface dépend du domaine, les données implémentent les contrats du domaine, et **le domaine ne dépend de rien** : ni du DOM, ni de `localStorage`. Il se teste donc sans navigateur.

| Couche | Dossier | Responsabilité |
|---|---|---|
| Interface | `src/ui` | Afficher les vues et réagir aux actions de l’utilisateur. Aucune règle métier. |
| Domaine | `src/domain` | Règles métier : validation du profil, calcul de la progression, correction des exercices, composition et notation de l’examen, comparaison des sorties. |
| Données | `src/data` | Persistance (`localStorage` derrière un contrat `StorageGateway`) et contenu pédagogique. |
| Application | `src/app` | Racine de composition : crée les objets et injecte les dépendances. Routage. |

### Les principes SOLID dans le code

| Principe | Application |
|---|---|
| **S** — Responsabilité unique | `QuizService` corrige, `ProgressRepository` stocke, le composant `questionCard` affiche. Chaque vue gère un seul écran. |
| **O** — Ouvert/fermé | Chaque type d’exercice a son évaluateur dans un `EvaluatorRegistry` (pattern Strategy). Ajouter un type ne modifie aucun code existant. |
| **L** — Substitution de Liskov | `LocalStorageGateway` et `InMemoryGateway` sont interchangeables partout où un `StorageGateway` est attendu. |
| **I** — Ségrégation des interfaces | Des contrats courts et ciblés : `StudentStore`, `ProgressStore`, `DraftStore`, `ContentCatalog`. |
| **D** — Inversion des dépendances | Les services reçoivent des abstractions par leur constructeur. Seul `src/app/main.js` connaît les implémentations concrètes. |

Plus de détails dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Structure du projet

```
java-mastery/
├── index.html                      Point d'entrée
├── assets/
│   ├── css/                        tokens, base, layout, composants, vues
│   ├── downloads/                  java-interview-practice.zip (projet Maven)
│   └── screenshots/                captures du README
├── src/
│   ├── app/                        main.js (composition), App.js (routes)
│   ├── domain/
│   │   ├── entities/               Student, Progress
│   │   ├── errors/                 ValidationError
│   │   ├── ports/                  contrats (JSDoc)
│   │   └── services/               Profile, Progress, Quiz, Exam, OutputChecker, Draft, ProgressTransfer
│   ├── data/
│   │   ├── storage/                StorageGateway, LocalStorageGateway, InMemoryGateway
│   │   ├── repositories/           Student, Progress, Draft
│   │   └── content/                modules/, exercises/, problems/, roadmap.js
│   └── ui/
│       ├── core/                   View, Router, utilitaires DOM
│       ├── components/             blocs de contenu, coloration Java, éditeur, cartes de question…
│       └── views/                  une vue par écran
├── practice-project/               projet Maven d'entraînement (squelettes + tests JUnit)
├── scripts/                        génération du projet Maven, archive .zip, vérification des exercices
├── tests/                          tests unitaires du domaine (node --test)
└── docs/                           architecture et guide de contribution
```

---

## Tests et vérifications

```bash
# Tests unitaires de la logique métier (Node.js 20+, sans dépendance)
npm test

# Exécute chaque exercice « que va afficher ce code ? » avec JShell (JDK 21+)
# et vérifie que la bonne réponse correspond à la sortie réelle
node scripts/verify-exercises.mjs
```

---

## Le projet Maven d’entraînement

Le dossier `practice-project/` contient un projet Maven (Java 21, JUnit 5) avec un squelette et une classe de tests par problème. Les squelettes sont **générés** à partir des données des problèmes (`src/data/content/problems/`), ce qui garantit que la plateforme et le projet restent synchronisés. Les tests sont écrits à la main dans `practice-project/src/test/java`.

```bash
# Régénérer les squelettes, le README du projet et l'archive téléchargeable
npm run build:practice
```

Les 186 tests ont été validés avec les solutions de référence : tous passent avec la solution. Sur les squelettes vides, seuls 2 tests passent, car ils vérifient des éléments déjà fournis (libellés, type d’exception).

---

## Contribuer au contenu

Ajouter un module, un exercice ou un problème ne demande que d’écrire des données : aucune modification de l’interface n’est nécessaire. Tout est expliqué dans [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md), avec les règles de rédaction (français soigné, exemples tirés de vrais cas IT, analogies).

---

## Feuille de route

- [x] Étape 1 : architecture, profil, tableau de bord, modules 1 à 5 (fondamentaux, contrôle de flux, String et API, méthodes et références, POO)
- [x] Étape 2 : modules 6 à 10 (immuabilité, Java moderne, wrappers, collections et generics, lambdas et Streams)
- [x] Étape 3 : modules 11 à 15 (exceptions, JVM et mémoire, concurrence, I/O et JDBC, conception, tests et Spring), examen de 30 questions
- [ ] Idées : espace enseignant (Firebase ou Supabase), mode sombre, export PDF des fiches « À retenir »

---

## Sources

Le cours s’appuie sur la documentation officielle, citée à la fin de chaque module :

- [Documentation Java SE 21 (Oracle)](https://docs.oracle.com/en/java/javase/21/)
- [Tutoriels Java (Oracle)](https://docs.oracle.com/javase/tutorial/)
- [dev.java, le site officiel d’apprentissage de Java](https://dev.java/learn/)
- [Java Language Specification](https://docs.oracle.com/javase/specs/)
- [Les JEP d’OpenJDK](https://openjdk.org/jeps/0)
- Joshua Bloch, *Effective Java*, 3e édition

---

## Licence

Distribué sous licence MIT. Voir [LICENSE](LICENSE).
