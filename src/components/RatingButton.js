import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const Colors = {
  text: '#2C3E50',
  textLight: '#7F8C8D',
  border: '#ECF0F1',
  rating: '#F1C40F',
  ratingInactive: '#E0E0E0',
  success: '#27AE60',
};

const RatingButton = ({ rating, onRate, disabled }) => {
  const maxRating = 6;
  const stars = [];

  for (let i = 1; i <= maxRating; i++) {
    stars.push(
      <TouchableOpacity
        key={i}
        onPress={() => onRate(i)}
        disabled={disabled || i <= rating}
        style={styles.starContainer}
        activeOpacity={0.6}
      >
        <Icon
          name={i <= rating ? 'star' : 'star-border'}
          size={32}
          color={i <= rating ? Colors.rating : Colors.ratingInactive}
        />
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.ratingHeader}>
        <Text style={styles.ratingLabel}>Student Rating</Text>
        <View style={styles.ratingValueContainer}>
          <Text style={styles.ratingValue}>{rating}</Text>
          <Text style={styles.ratingMax}>/6</Text>
        </View>
      </View>
      
      <View style={styles.starsContainer}>
        {stars}
      </View>
      
      {rating >= maxRating ? (
        <View style={styles.messageContainer}>
          <Icon name="check-circle" size={16} color={Colors.success} />
          <Text style={styles.successMessage}>Maximum rating achieved</Text>
        </View>
      ) : (
        <Text style={styles.hintMessage}>
          Tap stars to rate (max 6)
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ratingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
  },
  ratingValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  ratingValue: {
    fontSize: 28,
    fontWeight: '300',
    color: Colors.rating,
  },
  ratingMax: {
    fontSize: 16,
    color: Colors.textLight,
    marginLeft: 2,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  starContainer: {
    marginHorizontal: 4,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  successMessage: {
    color: Colors.success,
    fontSize: 14,
    marginLeft: 6,
    fontWeight: '400',
  },
  hintMessage: {
    color: Colors.textLight,
    fontSize: 13,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
});

export default RatingButton;