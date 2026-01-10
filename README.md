# 📱 Absence Manager

Application mobile React Native pour gérer les absences des étudiants et professeurs avec synchronisation en temps réel via Firebase.

![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![Platform](https://img.shields.io/badge/Platform-React%20Native%2BExpo-informational)

## ✨ Fonctionnalités principales

- ✅ Gestion complète des absences (CRUD)
- ✅ Authentification sécurisée (Firebase Auth)
- ✅ Synchronisation en temps réel (Firestore)
- ✅ 3 rôles: Étudiant, Professeur, Administrateur
- ✅ Interface intuitive avec navigation Tab + Stack
- ✅ Sauvegarde hors ligne (AsyncStorage)
- ✅ Support iOS & Android

---

## 🚀 Démarrage rapide

### Prérequis
- Node.js 16+
- Firebase project
- Expo Go app ou émulateur

### Installation et lancement

```bash
# Cloner le projet
git clone <url>
cd AbsenceManager

# Installer les dépendances
npm install

# Démarrer le serveur
npm start

# Scanner le QR code avec Expo Go
```

---

## 📱 Navigation et Écrans

### Tabs principaux
| Tab | Écran | Fonction |
|-----|-------|----------|
| 📋 Absences | AbsencesScreenV2 | Voir mes absences |
| ➕ Ajouter | AddAbsenceScreen | Déclarer une absence |
| 👤 Profil | ProfileScreenV2 | Gérer mon profil |

### Écrans d'authentification
- **LoginScreen**: Connexion
- **RegisterScreen**: Inscription avec attribution de rôle

---

## 🏗️ Structure du projet

```
src/
├── screens/           # 11 écrans React Native
├── navigation/        # AppNavigator (gestion des routes)
├── services/          # Firebase, Auth, Roles
├── context/           # AuthContext (state global)
├── hooks/             # useRole (détection du rôle)
├── components/        # Header, Card, EmptyState
└── utils/             # theme.js (design system)
```

---

## 🔐 Fonctionnalités par rôle

| Rôle | Fonction |
|------|----------|
| **Étudiant** | Voir ses absences, en déclarer |
| **Professeur** | Voir ses absences, en déclarer, voir les absences déclarées |
| **Admin** | Accès complet, gestion des utilisateurs |

---

## 🛠️ Stack technique

**Frontend**: React Native + Expo  
**Backend**: Firebase (Auth + Firestore)  
**State**: React Context API  
**Navigation**: React Navigation (Stack + Tabs)  
**Design**: Material Design + Theme personnalisé  
**Persistance**: AsyncStorage  

---

## 🗄️ Schéma Firestore

### Collections

**users**
```javascript
{
  uid: string,
  email: string,
  fullName: string,
  matricule: string,
  role: "etudiant" | "prof" | "admin",
  createdAt: timestamp
}
```

**absences**
```javascript
{
  id: string,
  userId: string,
  studentName: string,
  absencePersonType: "etudiant" | "prof",
  course: string,
  date: string,
  startTime: string,  // HH:MM
  endTime: string,    // HH:MM
  reason: string,
  status: "non justifié" | "justifié" | "en attente",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

---

## 🧪 Utilisation basique

### 1. S'inscrire
- Email et mot de passe
- Sélectionner son rôle
- Confirmer l'inscription

### 2. Se connecter
- Utiliser les mêmes identifiants

### 3. Déclarer une absence
- Aller à l'onglet "Ajouter"
- Remplir le formulaire (date, heures, raison)
- Soumettre

### 4. Gérer ses absences
- Onglet "Absences" affiche la liste
- Cliquer sur une absence pour modifier/supprimer
- Modifier la date, heure de début/fin, statut

### 5. Voir le profil
- Onglet "Profil"
- Voir les infos
- Se déconnecter

---

## 📝 Points importants

### Champs date/heure
- **Date**: Format YYYY-MM-DD
- **Heure de début**: Format HH:MM (ex: 08:30)
- **Heure de fin**: Format HH:MM (ex: 09:30)

### Statuts d'absence
- **Non justifié**: Absence déclarée sans raison
- **Justifié**: Absence avec justification
- **En attente**: En cours de traitement

### Rôles
- **Étudiant**: Déclare ses propres absences
- **Professeur**: Déclare ses propres absences + peut voir les absences déclarées
- **Admin**: Gestion complète des utilisateurs et absences
