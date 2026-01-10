import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  FlatList,
  Modal
} from 'react-native';
import { addDoc, collection, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function AddAbsenceScreen({ navigation }) {
  const { user, userData } = useAuth();
  const [loading, setLoading] = useState(false);
  
  // Type d'absence: 'prof' ou 'etudiant'
  const [absenceType, setAbsenceType] = useState('etudiant');
  
  // Liste des étudiants
  const [students, setStudents] = useState([]);
  const [showStudentPicker, setShowStudentPicker] = useState(false);
  const [studentEmail, setStudentEmail] = useState('');
  const [studentName, setStudentName] = useState('');
  
  // Liste des professeurs
  const [professors, setProfessors] = useState([]);
  const [showProfPicker, setShowProfPicker] = useState(false);
  
  // États du formulaire
  const [profName, setProfName] = useState('');
  const [profEmail, setProfEmail] = useState('');
  const [course, setCourse] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [startTime, setStartTime] = useState(new Date());
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [endTime, setEndTime] = useState(new Date());
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [reason, setReason] = useState('');
  const [status, setStatus] = useState('non justifié');

  // Charger les listes des étudiants et profs
  useEffect(() => {
    loadStudents();
    loadProfessors();
  }, []);

  const loadStudents = async () => {
    try {
      // Chercher les deux variations: 'etudiant' ET 'student'
      const q1 = query(collection(db, 'users'), where('role', '==', 'etudiant'));
      const q2 = query(collection(db, 'users'), where('role', '==', 'student'));
      
      const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);
      
      const studentsList = [];
      
      snapshot1.forEach((doc) => {
        studentsList.push({
          id: doc.id,
          email: doc.data().email,
          name: doc.data().name || doc.data().email,
        });
      });
      
      snapshot2.forEach((doc) => {
        studentsList.push({
          id: doc.id,
          email: doc.data().email,
          name: doc.data().name || doc.data().email,
        });
      });
      
      // Enlever les doublons par email et trier
      const uniqueStudents = Array.from(new Map(studentsList.map(s => [s.email, s])).values());
      const sorted = uniqueStudents.sort((a, b) => a.name.localeCompare(b.name));
      console.log('Étudiants chargés:', sorted.length, sorted);
      setStudents(sorted);
    } catch (error) {
      console.error('Erreur lors du chargement des étudiants:', error);
      Alert.alert('Erreur', 'Impossible de charger la liste des étudiants');
    }
  };

  const loadProfessors = async () => {
    try {
      // Chercher les deux variations: 'prof' ET 'teacher'
      const q1 = query(collection(db, 'users'), where('role', '==', 'prof'));
      const q2 = query(collection(db, 'users'), where('role', '==', 'teacher'));
      
      const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);
      
      const professorsList = [];
      
      snapshot1.forEach((doc) => {
        professorsList.push({
          id: doc.id,
          email: doc.data().email,
          name: doc.data().name || doc.data().email,
        });
      });
      
      snapshot2.forEach((doc) => {
        professorsList.push({
          id: doc.id,
          email: doc.data().email,
          name: doc.data().name || doc.data().email,
        });
      });
      
      // Enlever les doublons par email et trier
      const uniqueProfessors = Array.from(new Map(professorsList.map(p => [p.email, p])).values());
      const sorted = uniqueProfessors.sort((a, b) => a.name.localeCompare(b.name));
      console.log('Professeurs chargés:', sorted.length, sorted);
      setProfessors(sorted);
    } catch (error) {
      console.error('Erreur lors du chargement des professeurs:', error);
      Alert.alert('Erreur', 'Impossible de charger la liste des professeurs');
    }
  };

  // Formater la date pour l'affichage
  const formatDate = (date) => {
    return date.toISOString().split('T')[0]; // Format YYYY-MM-DD
  };

  // Formater l'heure (HH:MM)
  const formatTime = (date) => {
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  // Gestion du sélecteur de date
  const onDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === 'ios');
    setDate(currentDate);
  };

  // Validation du formulaire
  const validateForm = () => {
    if (absenceType === 'etudiant') {
      if (!studentName.trim()) {
        Alert.alert('Erreur', 'Veuillez sélectionner l\'étudiant');
        return false;
      }
      if (!studentEmail.trim()) {
        Alert.alert('Erreur', 'Veuillez sélectionner l\'étudiant');
        return false;
      }
      // Si admin, doit aussi sélectionner le prof
      if (userData?.role === 'admin') {
        if (!profName.trim()) {
          Alert.alert('Erreur', 'Veuillez sélectionner le professeur');
          return false;
        }
        if (!profEmail.trim()) {
          Alert.alert('Erreur', 'Veuillez sélectionner le professeur');
          return false;
        }
      }
    } else {
      // Type prof
      if (!profName.trim()) {
        Alert.alert('Erreur', 'Veuillez sélectionner le professeur');
        return false;
      }
      if (!profEmail.trim()) {
        Alert.alert('Erreur', 'Veuillez sélectionner le professeur');
        return false;
      }
    }
    if (!course.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir le cours');
      return false;
    }
    return true;
  };

  // Ajouter une absence
  const handleAddAbsence = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Erreur', 'Vous devez être connecté');
        setLoading(false);
        return;
      }

      // Construire l'objet absence selon le type
      const absenceData = {
        course: course.trim(),
        date: formatDate(date),
        startTime: formatTime(startTime),
        endTime: formatTime(endTime),
        reason: reason.trim(),
        status: status,
        createdBy: user.email,
        createdByName: userData?.name || user.email,
        absenceType: absenceType,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (absenceType === 'etudiant') {
        // Absence d'un étudiant déclarée par prof/admin
        absenceData.userId = studentEmail.trim().toLowerCase();
        absenceData.email = studentEmail.trim().toLowerCase();
        absenceData.studentName = studentName.trim();
        absenceData.absencePersonType = 'etudiant';
      } else {
        // Absence d'un prof déclarée par admin
        absenceData.userId = profEmail.trim().toLowerCase();
        absenceData.email = profEmail.trim().toLowerCase();
        absenceData.studentName = profName.trim();
        absenceData.absencePersonType = 'prof';
      }

      await addDoc(collection(db, 'absences'), absenceData);

      Alert.alert(
        'Succès',
        'Absence ajoutée avec succès',
        [
          {
            text: 'OK',
            onPress: () => {
              // Réinitialiser le formulaire
              setStudentName('');
              setStudentEmail('');
              setProfName('');
              setProfEmail('');
              setCourse('');
              setDate(new Date());
              setStartTime(new Date());
              setEndTime(new Date());
              setReason('');
              setStatus('non justifié');
              setAbsenceType('etudiant');
              
              // Retour à la liste
              navigation.goBack();
            }
          }
        ]
      );
    } catch (error) {
      console.error('Erreur lors de l\'ajout:', error);
      Alert.alert('Erreur', 'Impossible d\'ajouter l\'absence. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Nouvelle absence</Text>

        {/* Sélecteur de type d'absence - Seulement pour admin */}
        {userData?.role === 'admin' && (
          <View style={styles.formGroup}>
            <Text style={styles.label}>Type d'absence *</Text>
            <View style={styles.typeContainer}>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  absenceType === 'etudiant' && styles.typeButtonActive
                ]}
                onPress={() => setAbsenceType('etudiant')}
              >
                <Text style={[
                  styles.typeButtonText,
                  absenceType === 'etudiant' && styles.typeButtonTextActive
                ]}>
                  Étudiant
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  absenceType === 'prof' && styles.typeButtonActive
                ]}
                onPress={() => setAbsenceType('prof')}
              >
                <Text style={[
                  styles.typeButtonText,
                  absenceType === 'prof' && styles.typeButtonTextActive
                ]}>
                  Professeur
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* FORMULAIRE ÉTUDIANT */}
        {absenceType === 'etudiant' && (
          <>
            {/* Sélectionner l'étudiant */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Sélectionner l'étudiant *</Text>
              <TouchableOpacity
                style={styles.pickerButton}
                onPress={() => setShowStudentPicker(true)}
              >
                <Text style={[styles.pickerButtonText, !studentEmail && { color: '#999' }]}>
                  {studentName || 'Choisir un étudiant...'}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#007AFF" />
              </TouchableOpacity>
            </View>

            {/* Modal Picker pour étudiants */}
            <Modal
              animationType="slide"
              transparent={true}
              visible={showStudentPicker}
              onRequestClose={() => setShowStudentPicker(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.pickerModalContent}>
                  <View style={styles.pickerHeader}>
                    <Text style={styles.pickerTitle}>Sélectionner l'étudiant</Text>
                    <TouchableOpacity onPress={() => setShowStudentPicker(false)}>
                      <Ionicons name="close" size={24} color="#007AFF" />
                    </TouchableOpacity>
                  </View>
                  <FlatList
                    data={students}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.pickerItem}
                        onPress={() => {
                          setStudentEmail(item.email);
                          setStudentName(item.name);
                          setShowStudentPicker(false);
                        }}
                      >
                        <View>
                          <Text style={styles.pickerItemName}>{item.name}</Text>
                          <Text style={styles.pickerItemEmail}>{item.email}</Text>
                        </View>
                        {studentEmail === item.email && (
                          <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
                        )}
                      </TouchableOpacity>
                    )}
                    keyExtractor={(item) => item.email}
                    ListEmptyComponent={
                      <View style={styles.emptyPickerContainer}>
                        <Text style={styles.emptyPickerText}>Aucun étudiant trouvé</Text>
                      </View>
                    }
                  />
                </View>
              </View>
            </Modal>

            {/* Sélectionner le professeur - Seulement pour admin qui déclare une absence étudiant */}
            {userData?.role === 'admin' && (
              <View style={styles.formGroup}>
                <Text style={styles.label}>Sélectionner le professeur *</Text>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => setShowProfPicker(true)}
                >
                  <Text style={[styles.pickerButtonText, !profEmail && { color: '#999' }]}>
                    {profName || 'Choisir un professeur...'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color="#007AFF" />
                </TouchableOpacity>
              </View>
            )}

            {/* Modal Picker pour professeurs (dans formulaire étudiant) */}
            {userData?.role === 'admin' && (
              <Modal
                animationType="slide"
                transparent={true}
                visible={showProfPicker}
                onRequestClose={() => setShowProfPicker(false)}
              >
                <View style={styles.modalOverlay}>
                  <View style={styles.pickerModalContent}>
                    <View style={styles.pickerHeader}>
                      <Text style={styles.pickerTitle}>Sélectionner le professeur</Text>
                      <TouchableOpacity onPress={() => setShowProfPicker(false)}>
                        <Ionicons name="close" size={24} color="#007AFF" />
                      </TouchableOpacity>
                    </View>
                    <FlatList
                      data={professors}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.pickerItem}
                          onPress={() => {
                            setProfEmail(item.email);
                            setProfName(item.name);
                            setShowProfPicker(false);
                          }}
                        >
                          <View>
                            <Text style={styles.pickerItemName}>{item.name}</Text>
                            <Text style={styles.pickerItemEmail}>{item.email}</Text>
                          </View>
                          {profEmail === item.email && (
                            <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
                          )}
                        </TouchableOpacity>
                      )}
                      keyExtractor={(item) => item.email}
                      ListEmptyComponent={
                        <View style={styles.emptyPickerContainer}>
                          <Text style={styles.emptyPickerText}>Aucun professeur trouvé</Text>
                        </View>
                      }
                    />
                  </View>
                </View>
              </Modal>
            )}

            {/* Cours */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Cours *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Mathématiques, Physique..."
            value={course}
            onChangeText={setCourse}
            editable={!loading}
          />
        </View>
          </>
        )}

        {/* FORMULAIRE PROF */}
        {absenceType === 'prof' && userData?.role === 'admin' && (
          <>
            {/* Sélectionner le professeur */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Sélectionner le professeur *</Text>
              <TouchableOpacity
                style={styles.pickerButton}
                onPress={() => setShowProfPicker(true)}
              >
                <Text style={[styles.pickerButtonText, !profEmail && { color: '#999' }]}>
                  {profName || 'Choisir un professeur...'}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#007AFF" />
              </TouchableOpacity>
            </View>

            {/* Modal Picker pour professeurs */}
            <Modal
              animationType="slide"
              transparent={true}
              visible={showProfPicker}
              onRequestClose={() => setShowProfPicker(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.pickerModalContent}>
                  <View style={styles.pickerHeader}>
                    <Text style={styles.pickerTitle}>Sélectionner le professeur</Text>
                    <TouchableOpacity onPress={() => setShowProfPicker(false)}>
                      <Ionicons name="close" size={24} color="#007AFF" />
                    </TouchableOpacity>
                  </View>
                  <FlatList
                    data={professors}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.pickerItem}
                        onPress={() => {
                          setProfEmail(item.email);
                          setProfName(item.name);
                          setShowProfPicker(false);
                        }}
                      >
                        <View>
                          <Text style={styles.pickerItemName}>{item.name}</Text>
                          <Text style={styles.pickerItemEmail}>{item.email}</Text>
                        </View>
                        {profEmail === item.email && (
                          <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
                        )}
                      </TouchableOpacity>
                    )}
                    keyExtractor={(item) => item.email}
                    ListEmptyComponent={
                      <View style={styles.emptyPickerContainer}>
                        <Text style={styles.emptyPickerText}>Aucun professeur trouvé</Text>
                      </View>
                    }
                  />
                </View>
              </View>
            </Modal>

            {/* Cours */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Cours *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Mathématiques, Physique..."
                value={course}
                onChangeText={setCourse}
                editable={!loading}
              />
            </View>
          </>
        )}

        {/* Champs communs (Date, Heures, Raison, Statut) */}
        {/* Date */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Date *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
            disabled={loading}
          >
            <Text style={styles.dateText}>{formatDate(date)}</Text>
          </TouchableOpacity>
          
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
              maximumDate={new Date()}
            />
          )}
        </View>

        {/* Heure de départ */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Heure de départ *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowStartTimePicker(true)}
            disabled={loading}
          >
            <Text style={styles.dateText}>{formatTime(startTime)}</Text>
          </TouchableOpacity>
          
          {showStartTimePicker && (
            <DateTimePicker
              value={startTime}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedTime) => {
                if (selectedTime) setStartTime(selectedTime);
                setShowStartTimePicker(false);
              }}
            />
          )}
        </View>

        {/* Heure de fin */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Heure de fin *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowEndTimePicker(true)}
            disabled={loading}
          >
            <Text style={styles.dateText}>{formatTime(endTime)}</Text>
          </TouchableOpacity>
          
          {showEndTimePicker && (
            <DateTimePicker
              value={endTime}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedTime) => {
                if (selectedTime) setEndTime(selectedTime);
                setShowEndTimePicker(false);
              }}
            />
          )}
        </View>

        {/* Raison */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Raison (optionnel)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Ex: Maladie, Problème familial..."
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={3}
            editable={!loading}
          />
        </View>

        {/* Statut */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Statut</Text>
          <View style={styles.statusContainer}>
            {['non justifié', 'justifié', 'en attente'].map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.statusOption,
                  status === option && styles.statusOptionSelected
                ]}
                onPress={() => setStatus(option)}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.statusText,
                    status === option && styles.statusTextSelected
                  ]}
                >
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bouton d'ajout */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleAddAbsence}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.submitButtonText}>Ajouter l'absence</Text>
          )}
        </TouchableOpacity>

        {/* Bouton annuler */}
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={styles.cancelButtonText}>Annuler</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#333',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#007AFF',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  typeButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#005EC8',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  typeButtonTextActive: {
    color: 'white',
    textAlign: 'center',
    color: '#333',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  pickerButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  pickerModalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  pickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  pickerItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  pickerItemEmail: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  emptyPickerContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyPickerText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  dateButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  statusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statusOption: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    minWidth: 100,
  },
  statusOptionSelected: {
    backgroundColor: '#007AFF',
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  statusTextSelected: {
    color: 'white',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: 'white',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
});
