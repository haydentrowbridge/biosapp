import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  FlatList,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
  Text,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFeed, setCurrentIndex } from '../store/slices/videoSlice';
import VideoCard from '../components/VideoCard';
import ScriptureCard from '../components/ScriptureCard';
import PrayerCard from '../components/PrayerCard';
import { COLORS } from '../constants/config';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function FeedScreen() {
  const dispatch = useDispatch();
  const { feed, currentIndex, loading, hasMore, page } = useSelector((state) => state.video);
  const flatListRef = useRef(null);
  const [viewableIndex, setViewableIndex] = useState(0);

  useEffect(() => {
    dispatch(fetchFeed({ page: 1 }));
  }, []);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const index = viewableItems[0].index;
      setViewableIndex(index);
      dispatch(setCurrentIndex(index));

      // Load more when near the end
      if (hasMore && !loading && index >= feed.length - 3) {
        dispatch(fetchFeed({ page: page + 1 }));
      }
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 80,
  }).current;

  const renderItem = ({ item, index }) => {
    const isActive = index === viewableIndex;

    if (item.isContextualContent) {
      if (item.type === 'scripture') {
        return <ScriptureCard data={item} />;
      } else if (item.type === 'prayer') {
        return <PrayerCard data={item} />;
      }
    }

    return <VideoCard video={item} isActive={isActive} />;
  };

  if (feed.length === 0 && loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading feed...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={feed}
        renderItem={renderItem}
        keyExtractor={(item, index) => item.id || `item-${index}`}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToAlignment="start"
        snapToInterval={SCREEN_HEIGHT}
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(data, index) => ({
          length: SCREEN_HEIGHT,
          offset: SCREEN_HEIGHT * index,
          index,
        })}
        ListFooterComponent={
          loading && feed.length > 0 ? (
            <View style={styles.footer}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  footer: {
    height: SCREEN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
