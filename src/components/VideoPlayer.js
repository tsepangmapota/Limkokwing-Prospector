import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { Video } from 'expo-av';
import Icon from 'react-native-vector-icons/MaterialIcons';

const { width } = Dimensions.get('window');

const Colors = {
  accent: '#3498DB',
  textLight: '#7F8C8D',
};

const VideoPlayer = ({ videoUrl }) => {
  const [status, setStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const videoRef = useRef(null);

  const videoSource = typeof videoUrl === 'string' ? { uri: videoUrl } : videoUrl;

  return (
    <View style={styles.container}>
      {loading && !error && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.text}>Loading video...</Text>
        </View>
      )}
      
      {error && (
        <View style={styles.overlay}>
          <Icon name="error-outline" size={40} color="#FFF" />
          <Text style={styles.text}>Failed to load video</Text>
        </View>
      )}
      
      <Video
        ref={videoRef}
        source={videoSource}
        style={styles.video}
        useNativeControls
        resizeMode="contain"
        onLoadStart={() => {
          setLoading(true);
          setError(false);
        }}
        onLoad={() => {
          setLoading(false);
          setError(false);
        }}
        onError={(err) => {
          console.log('Video error:', err);
          setLoading(false);
          setError(true);
        }}
        isLooping={false}
        onPlaybackStatusUpdate={setStatus}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 220,
    backgroundColor: '#000',
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 10,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: 10,
  },
  text: {
    color: '#FFF',
    marginTop: 8,
    fontSize: 14,
  },
});

export default VideoPlayer;
