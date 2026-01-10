import { useAuth } from '../context/AuthContext';

// Hook pour vérifier les permissions
export const useRole = () => {
  const { userData, isStudent, isProfessor, isAdmin, canManageAbsences } = useAuth();

  const checkPermission = (requiredRole) => {
    if (!userData) return false;

    switch (requiredRole) {
      case 'student':
        return isStudent;
      case 'professor':
        return isProfessor;
      case 'admin':
        return isAdmin;
      case 'teacher_or_admin':
        return isProfessor || isAdmin;
      default:
        return false;
    }
  };

  const getRoleName = () => {
    if (isStudent) return 'Étudiant';
    if (isProfessor) return 'Professeur';
    if (isAdmin) return 'Administrateur';
    return 'Utilisateur';
  };

  return {
    role: userData?.role || 'etudiant',
    roleName: getRoleName(),
    isStudent,
    isProfessor,
    isAdmin,
    canManageAbsences,
    checkPermission,
    hasPermission: checkPermission,
  };
};
