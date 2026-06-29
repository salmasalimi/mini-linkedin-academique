# Mini LinkedIn Académique

Description du projet de réseau social académique "Mini LinkedIn" reliant les étudiants de l'académie pour le partage d'opportunités, de candidatures et de discussions en temps réel.

## 🛠️ Technologies

### L'extrémité avant (Frontend)
Le projet comporte deux applications frontend distantes basées sur **React 19** et construites avec **Vite** :
* **React 19** avec Hooks
* **API Axios** pour les appels HTTP
* **TailwindCSS 3.4** pour le design réactif (frontend-main)
* **React Router 7** pour la navigation
* **StompJS & SockJS-Client** pour les discussions en temps réel
* **jsPDF & html2pdf.js** pour la génération de rapports/CV au format PDF
* **Lucide React** pour les icônes modernes

### Backend
Le backend est une API REST construite en Java avec Spring Boot :
* **Spring Boot 3.2.4** (Java 21)
* **MySQL** (base de données relationnelle)
* **Hibernate/JPA** (ORM)
* **Spring Security + JWT** (authentification et autorisation)
* **Spring Boot WebSocket (STOMP)** pour le chat en temps réel
* **Lombok** pour la génération automatique de code (getters, setters, constructeurs)
* **API Groq (IA)** intégrée

---

## 📋 Prérequis

* **Java 21+** (JDK)
* **Node.js 18+** et **npm**
* **MySQL 8.0+**

---

## 🚀 Installation

### 1. Cloner le projet
Dans votre terminal :
```bash
git clone https://github.com/salmasalimi/mini-linkedin-academique.git
cd mini-linkedin-academique
```

### 2. Configuration de la base de données
1. Démarrez votre serveur MySQL.
2. Créez la base de données requise :
   ```sql
   CREATE DATABASE mini_linkedin_academique;
   ```
3. Importez les données initiales depuis le fichier SQL `mini_linkedin_academique.sql` présent à la racine :
   ```bash
   mysql -u root -p mini_linkedin_academique < mini_linkedin_academique.sql
   ```

### 3. Configuration du Backend
1. Naviguez dans le dossier du backend :
   ```bash
   cd "Mini linkdIn Acd"
   ```
2. Modifiez le fichier `src/main/resources/application.properties` pour configurer vos accès de base de données :
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/mini_linkedin_academique
   spring.datasource.username=VOTRE_NOM_DUTILISATEUR
   spring.datasource.password=VOTRE_MOT_DE_PASSE
   
   # Clé d'API Groq (si nécessaire)
   groq.api.key=${GROQ_API_KEY:votre_cle_groq_ici}
   ```
3. Exécutez le serveur backend à l'aide de Maven :
   ```bash
   mvnw spring-boot:run
   ```

### 4. Configuration des Frontends
Pour chacun des frontends (`frontend-main` et `frontend-admin`) :

1. Allez dans le répertoire :
   ```bash
   cd ../frontend-main # ou cd ../frontend-admin
   ```
2. Installez les packages :
   ```bash
   npm install
   ```
3. Démarrez l'application web en mode développement :
   ```bash
   npm run dev
   ```
```
