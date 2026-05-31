import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
    ActivityIndicator, Alert,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { addLog } from '../services/diaryService';
import { uploadImage } from '../services/uploadService';
import FoodLogItem from './FoodLogItem';

/**
 * MealSection - each section component
 * @param {string} mealType - sectio type-breakfast/lunch/dinner
 * @param {string} title - sectino tilte
 * @param {array} logs - logs array of the food type
 * @param {string} entryId - diary entry id
 * @param {function} onLogAdded - Callback after log adding
 * @param {function} onLogDeleted - Callback after log deleting
 */
export default function MealSection({
  mealType, title, logs, entryId, onLogAdded, onLogDeleted
}) {
  const { token } = useAuth();
  const [modalVisible, setModalVisible] = useState(false);
  const [foodName, setFoodName] = useState('');
  const [memo, setMemo] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Choose image from gallery
  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Gallery access permission is required.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  // Take photo with camera
  const pickFromCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Camera access permission is required.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  // Choose modal for image pick.
  const handleImagePick = () => {
    Alert.alert(
      'Add Photo',
      'How would you like to add a photo?',
      [
        { text: 'gallery', onPress: pickFromGallery },
        { text: 'camera', onPress: pickFromCamera },
        { text: 'cancel', style: 'cancel' },
      ]
    );
  };

  // Add log
  const handleAddLog = async () => {
    if (!foodName.trim()) {
      setError('Input the food menu.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      let uploadedImageUrl = null;

      // Upload image in server if there is exisit.
      if (imageUri) {
        const uploadResult = await uploadImage(token, imageUri);
        uploadedImageUrl = uploadResult.imageUrl;
      }

      // Add log in server
      await addLog(token, entryId, mealType, foodName, memo, uploadedImageUrl);

      // Initialize the form and close the modal
      setModalVisible(false);
      setFoodName('');
      setMemo('');
      setImageUri(null);
      // Request parent component to refresh logs
      onLogAdded();
    } catch (err) {
      setError(err.message || '추가에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* sectio header */}
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* log order */}
      {logs.length === 0 ? (
        <Text style={styles.emptyText}>No items yet</Text>
      ) : (
        logs.map(log => (
          <FoodLogItem
            key={log._id}
            log={log}
            onDelete={() => onLogDeleted(log._id)}
          />
        ))
      )}

      {/* Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{title} 추가</Text>

            {/* Error message */}
            {error && <Text style={styles.error}>{error}</Text>}

            {/* Enter food menu */}
            <TextInput
              style={styles.input}
              placeholder="Food menu"
              value={foodName}
              onChangeText={setFoodName}
            />

            {/* Enter memo */}
            <TextInput
              style={styles.input}
              placeholder="메모 (선택)"
              value={memo}
              onChangeText={setMemo}
            />

            {/* Add photo button */}
            <TouchableOpacity
              style={styles.imageButton}
              onPress={handleImagePick}
            >
              <Text style={styles.imageButtonText}>
                {imageUri ? '📷 image selected' : '📷 add photo'}
              </Text>
            </TouchableOpacity>

            {/* add/cancel button */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setModalVisible(false);
                  setFoodName('');
                  setMemo('');
                  setImageUri(null);
                  setError(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleAddLog}
                disabled={isLoading}
              >
                {isLoading
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.confirmButtonText}>Add</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#2D6A4F',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyText: {
    color: 'gray',
    textAlign: 'center',
    paddingVertical: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#2D6A4F',
  },
  error: {
    color: 'red',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  imageButton: {
    borderWidth: 1,
    borderColor: '#2D6A4F',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  imageButtonText: {
    color: '#2D6A4F',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#333',
  },
  confirmButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#2D6A4F',
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});