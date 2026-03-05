import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const Colors = {
  primary: '#2C3E50',
  accent: '#3498DB',
  surface: '#FFFFFF',
  text: '#2C3E50',
  textLight: '#7F8C8D',
  border: '#ECF0F1',
  rating: '#F1C40F',
};

const CourseCard = ({ course, onPress }) => {
  const imageSource = typeof course.image === 'string' 
    ? { uri: course.image } 
    : course.image;

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => onPress && onPress()}
      activeOpacity={0.7}
    >
      <Image
        source={imageSource}
        style={styles.image}
        resizeMode="cover"
      />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={2}>
            {course.name}
          </Text>
          <View style={styles.ratingBadge}>
            <Icon name="star" size={12} color={Colors.rating} />
            <Text style={styles.ratingText}>{course.rating}/6</Text>
          </View>
        </View>
        
        <Text style={styles.description} numberOfLines={2}>
          {course.description}
        </Text>
        
        <View style={styles.footer}>
          <View style={styles.durationIndicator}>
            <Icon name="schedule" size={14} color={Colors.accent} />
            <Text style={styles.durationText}>{course.duration || '3 Years'}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    flexDirection: 'row',
    height: 120,
  },
  image: {
    width: 100,
    height: '100%',
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginRight: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(241, 196, 15, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  ratingText: {
    marginLeft: 2,
    fontSize: 11,
    color: Colors.text,
    fontWeight: '500',
  },
  description: {
    fontSize: 12,
    color: Colors.textLight,
    lineHeight: 16,
    marginVertical: 4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationText: {
    marginLeft: 4,
    fontSize: 11,
    color: Colors.accent,
    fontWeight: '500',
  },
});

export default CourseCard;