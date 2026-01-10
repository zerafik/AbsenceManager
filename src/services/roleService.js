import { doc, getDoc, updateDoc, collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';

// Récupérer le rôle d'un utilisateur
export const getUserRole = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return userDoc.data().role || 'etudiant';
    }
    return 'etudiant'; // Rôle par défaut
  } catch (error) {
    console.error('Erreur lors de la récupération du rôle:', error);
    return 'etudiant';
  }
};

// Vérifier si l'utilisateur a un rôle spécifique
export const hasRole = async (userId, requiredRole) => {
  const userRole = await getUserRole(userId);
  return userRole === requiredRole;
};

// Vérifier si l'utilisateur a un des rôles
export const hasAnyRole = async (userId, requiredRoles) => {
  const userRole = await getUserRole(userId);
  return requiredRoles.includes(userRole);
};

// Changer le rôle d'un utilisateur (admin seulement)
export const updateUserRole = async (userId, newRole) => {
  try {
    const validRoles = ['etudiant', 'prof', 'admin'];
    if (!validRoles.includes(newRole)) {
      throw new Error('Rôle invalide');
    }

    await updateDoc(doc(db, 'users', userId), {
      role: newRole,
      updatedAt: new Date(),
    });
    return true;
  } catch (error) {
    console.error('Erreur lors du changement de rôle:', error);
    throw error;
  }
};

// Récupérer tous les utilisateurs avec leurs rôles
export const getAllUsers = async () => {
  try {
    const usersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(usersQuery);

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    return [];
  }
};
