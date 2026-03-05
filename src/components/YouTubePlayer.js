import React from 'react';
import { View, StyleSheet, Dimensions, ActivityIndicator, Platform } from 'react-native';
import WebView from 'react-native-webview';

const { width } = Dimensions.get('window');

const YouTubePlayer = ({ videoId, height = 220 }) => {
  if (!videoId) {
    return (
      <View style={[styles.container, { height }, styles.center]}>
        <ActivityIndicator size="large" color="#3498DB" />
      </View>
    );
  }

  // For web platform, use iframe directly
  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, { height }]}>
        <iframe
          width="100%"
          height="100%"
          src={`https://www.youtube.com/embed/${videoId}`}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ borderRadius: 12 }}
        />
      </View>
    );
  }

  // For native platforms, use WebView
  return (
    <View style={[styles.container, { height }]}>
      <WebView
        style={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsFullscreenVideo={true}
        source={{
          uri: `https://www.youtube.com/embed/${videoId}?playsinline=1&showinfo=0&rel=0`
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#000',
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 10,
  },
  webview: {
    flex: 1,
    backgroundColor: '#000',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default YouTubePlayer;