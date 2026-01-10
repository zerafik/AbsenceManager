import React, { useState } from 'react';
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
  ActivityIndicator
} from 'react-native';
import { doc, updateDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function EditAbsenceScreen({ route, navigation }) {
  const { absence } = route.params;
  
  // Déterminer le type de personne absente
  const personType = absence.absencePersonType || absence.absenceType || 'etudiant';
  const isProf = personType === 'prof' || personType === 'teacher';
  const personLabel = isProf ? 'Professeur' : 'Étudiant';
  
  // États du formulaire
  const [studentName, setStudentName] = useState(absence.studentName || '');
  const [course, setCourse] = useState(absence.course || '');
  const [date, setDate] = useState(
    absence.date ? new Date(absence.date) : new Date()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [startTime, setStartTime] = useState(absence.startTime || '08:00');
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [endTime, setEndTime] = useState(absence.endTime || '09:00');
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [reason, setReason] = useState(absence.reason || '');
  const [status, setStatus] = useState(absence.status || 'non justifié');
  const [loading, setLoading] = useState(false);

  // Formater la date
  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  // Gestion du date picker
  const onDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === 'ios');
    setDate(currentDate);
  };

  // Gestion du time picker (heure de départ)
  const onStartTimeChange = (event, selectedTime) => {
    if (selectedTime) {
      const hours = String(selectedTime.getHours()).padStart(2, '0');
      const minutes = String(selectedTime.getMinutes()).padStart(2, '0');
      setStartTime(`${hours}:${minutes}`);
    }
    setShowStartTimePicker(Platform.OS === 'ios');
  };

  // Gestion du time picker (heure de fin)
  const onEndTimeChange = (event, selectedTime) => {
    if (selectedTime) {
      const hours = String(selectedTime.getHours()).padStart(2, '0');
      const minutes = String(selectedTime.getMinutes()).padStart(2, '0');
      setEndTime(`${hours}:${minutes}`);
    }
    setShowEndTimePicker(Platform.OS === 'ios');
  };

  // Validation
  const validateForm = () => {
    if (!studentName.trim()) {
      Alert.alert('Erreur', `Le nom du ${personLabel.toLowerCase()} est requis`);
      return false;
    }
    if (!course.trim()) {
      Alert.alert('Erreur', 'Le cours est requis');
      return false;
    }
    return true;
  };

  // Mettre à jour l'absence
  const handleUpdateAbsence = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const absenceRef = doc(db, 'absences', absence.id);
      
      await updateDoc(absenceRef, {
        studentName: studentName.trim(),
        course: course.trim(),
        date: formatDate(date),
        startTime: startTime,
        endTime: endTime,
        reason: reason.trim(),
        status: status,
        updatedAt: serverTimestamp(),
      });

      Alert.alert(
        'Succès',
        'Absence mise à jour avec succès',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Erreur de mise à jour:', error);
      Alert.alert('Erreur', 'Impossible de mettre à jour l\'absence');
    } finally {
      setLoading(false);
    }
  };

  // Supprimer l'absence
  const handleDeleteAbsence = async () => {
    Alert.alert(
      'Supprimer',
      'Êtes-vous sûr de vouloir supprimer cette absence ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'absences', absence.id));
              Alert.alert('Succès', 'Absence supprimée');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer l\'absence');
            }
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Modifier l'absence</Text>

        {/* Informations de base */}
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>ID: {absence.id.substring(0, 8)}...</Text>
          <Text style={styles.infoLabel}>
            Créée le: {absence.createdAt?.toDate?.().toLocaleDateString() || 'Date inconnue'}
          </Text>
        </View>

        {/* Nom de l'étudiant ou du professeur */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Nom du {personLabel} *</Text>
          <TextInput
            style={styles.input}
            value={studentName}
            onChangeText={setStudentName}
            editable={!loading}
          />
        </View>

        {/* Cours */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Cours *</Text>
          <TextInput
            style={styles.input}
            value={course}
            onChangeText={setCourse}
            editable={!loading}
          />
        </View>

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
            <Text style={styles.dateText}>{startTime}</Text>
          </TouchableOpacity>
          
          {showStartTimePicker && (
            <DateTimePicker
              value={new Date(`2024-01-01T${startTime}:00`)}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onStartTimeChange}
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
            <Text style={styles.dateText}>{endTime}</Text>
          </TouchableOpacity>
          
          {showEndTimePicker && (
            <DateTimePicker
              value={new Date(`2024-01-01T${endTime}:00`)}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onEndTimeChange}
            />
          )}
        </View>

        {/* Raison */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Raison</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={3}
            editable={!loading}
            placeholder="Raison de l'absence..."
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

        {/* Boutons d'action */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.updateButton, loading && styles.buttonDisabled]}
            onPress={handleUpdateAbsence}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.updateButtonText}>Mettre à jour</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDeleteAbsence}
            disabled={loading}
          >
            <Text style={styles.deleteButtonText}>Supprimer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </TouchableOpacity>
        </View>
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
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  infoBox: {
    backgroundColor: '#E3F2FD',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  infoLabel: {
    fontSize: 14,
    color: '#1976D2',
    marginBottom: 5,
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
  actionButtons: {
    marginTop: 30,
  },
  updateButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  updateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  deleteButtonText: {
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
