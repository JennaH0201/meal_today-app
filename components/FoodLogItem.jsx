import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

/**
 * FoodLogItem 
 */
export default function FoodLogItem({ log, onDelete }) {

  // Notification for delete confirmation
  const handleDelete = () => {
    Alert.alert(
      'Delete',
      'Would you like to delete this?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {log.imageUrl && (
        <Image
          source={{ uri: log.imageUrl }}
          style={styles.image}
        />
      )}

      <View style={styles.content}>
        {/* Food item */}
        <Text style={styles.foodName}>
          {log.foodItemId || 'Food Item'}
        </Text>

        {/* Show if there is a note */}
        {log.memo && (
          <Text style={styles.memo}>{log.memo}</Text>
        )}
      </View>

      {/* Delete button */}
      <TouchableOpacity onPress={handleDelete}>
        <Text style={styles.deleteButton}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  foodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  memo: {
    fontSize: 14,
    color: 'gray',
    marginTop: 2,
  },
  deleteButton: {
    fontSize: 20,
    padding: 4,
  },
});