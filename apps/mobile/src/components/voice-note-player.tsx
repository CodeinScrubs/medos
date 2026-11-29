import Ionicons from '@expo/vector-icons/Ionicons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Row, Text } from '@/components/ui';
import { formatDuration } from '@/lib/duration';
import { prepareAudioForPlayback } from '@/platform/audio';
import { logError } from '@/platform/error-log';
import { mediaExists } from '@/platform/media';
import { useTheme } from '@/theme';

/**
 * Play / pause with a progress bar. Rewinds to the start when it finishes, so
 * the next tap replays rather than doing nothing.
 *
 * Two things here are deliberate, both learned from a voice note that would
 * not play:
 *
 * 1. **The audio session is set for playback on every press.** Recording
 *    switches the session to record, and nothing switched it back for
 *    playback — the very next thing the user does after recording is press
 *    play, on the same screen.
 * 2. **The press reads `player.playing`, not the status snapshot.** The status
 *    arrives by event; if one is missed the button would toggle against a
 *    stale idea of what the player is doing, which looks exactly like a dead
 *    button.
 *
 * And when it still cannot play, it says so in the row instead of doing
 * nothing quietly.
 */
export function VoiceNotePlayer({
  uri,
  relativePath,
  durationMs,
  caption,
  onLongPress,
}: {
  uri: string | null;
  /** When given, the file is checked on disk before playing. */
  relativePath?: string | null;
  durationMs?: number | null;
  caption?: string | null;
  onLongPress?: () => void;
}) {
  const { colors, radii, spacing } = useTheme();
  const player = useAudioPlayer(uri ?? null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const [problem, setProblem] = useState<string | null>(null);
  const [trackWidth, setTrackWidth] = useState(0);
  const [rate, setRate] = useState(1);
  const starting = useRef(false);
  const reportProblem = useCallback((error: unknown, message = 'پخش نشد') => {
    setProblem(message);
    logError(error, { source: 'handled', context: 'voice note playback' });
  }, []);

  useEffect(() => {
    if (!status.didJustFinish) return;
    async function rewind() {
      player.pause();
      await player.seekTo(0);
    }
    void rewind().catch(reportProblem);
  }, [status.didJustFinish, player, reportProblem]);

  async function toggle() {
    if (starting.current) return;
    starting.current = true;
    try {
      if (player.playing) {
        player.pause();
        return;
      }
      if (!uri || (relativePath && !mediaExists(relativePath))) {
        setProblem('فایل صدا پیدا نشد');
        return;
      }
      setProblem(null);
      await prepareAudioForPlayback();
      // A player that never finished loading — the file arrived a moment ago,
      // or the session was busy — gets its source again rather than silence.
      if (!status.isLoaded) player.replace(uri);
      if (status.didJustFinish) await player.seekTo(0);
      player.setPlaybackRate(rate);
      player.play();
    } catch (e) {
      reportProblem(e);
    } finally {
      starting.current = false;
    }
  }

  function changeRate() {
    if (starting.current) return;
    const next = rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1;
    try {
      player.setPlaybackRate(next);
      setRate(next);
    } catch (e) {
      reportProblem(e, 'سرعت پخش تغییر نکرد');
    }
  }

  const canSeek = Boolean(uri) && status.isLoaded && Number.isFinite(status.duration) && status.duration > 0;
  function seek(seconds: number) {
    if (!canSeek || starting.current || !Number.isFinite(seconds)) return;
    const target = Math.max(0, Math.min(seconds, status.duration));
    setProblem(null);
    void player.seekTo(target).catch((e) => reportProblem(e, 'جابه‌جایی انجام نشد'));
  }

  const total = status.duration > 0 ? status.duration * 1000 : (durationMs ?? 0);
  const elapsed = status.currentTime * 1000;
  const progress = total > 0 ? Math.min(elapsed / total, 1) : 0;

  return (
    <Pressable
      onLongPress={onLongPress}
      style={{
        backgroundColor: colors.surfaceAlt,
        borderRadius: radii.md,
        padding: spacing.sm,
      }}
    >
      <Row gap="sm">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={status.playing ? 'توقف' : 'پخش'}
          onPress={() => void toggle()}
          hitSlop={8}
          style={[styles.play, { backgroundColor: colors.primary, borderRadius: radii.full }]}
        >
          <Ionicons name={status.playing ? 'pause' : 'play'} size={18} color={colors.primaryText} />
        </Pressable>

        <View style={styles.grow}>
          {caption ? (
            <Text variant="caption" numberOfLines={1}>
              {caption}
            </Text>
          ) : null}
          {problem ? (
            <Text variant="tiny" style={{ color: colors.danger }}>
              {problem}
            </Text>
          ) : null}
          {/* Progress runs left-to-right like every audio scrubber, even in RTL. */}
          <Pressable
            accessibilityRole="adjustable"
            accessibilityLabel="جابه‌جایی در زمان وویس"
            accessibilityValue={{ text: formatDuration(elapsed) }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            disabled={!canSeek}
            onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
            onPress={(e) => {
              if (trackWidth > 0) seek((e.nativeEvent.locationX / trackWidth) * status.duration);
            }}
            onAccessibilityAction={(e) => {
              const action = e.nativeEvent.actionName;
              if (action === 'increment') seek(status.currentTime + 10);
              if (action === 'decrement') seek(status.currentTime - 10);
            }}
            style={styles.scrubber}
          >
            <View pointerEvents="none" style={[styles.track, { backgroundColor: colors.border, direction: 'ltr' }]}>
              <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: colors.primary }]} />
            </View>
          </Pressable>
        </View>

        <Text variant="tiny" color="textMuted">
          {status.playing || elapsed > 0 ? formatDuration(elapsed) : formatDuration(total)}
        </Text>
        {uri ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`سرعت پخش ${rate} برابر`}
            onPress={changeRate}
            style={styles.rate}
            hitSlop={4}
          >
            <Text variant="tiny" color={rate === 1 ? 'textMuted' : 'primary'} numeric>
              {rate}×
            </Text>
          </Pressable>
        ) : null}
      </Row>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1, gap: 4 },
  play: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  scrubber: { minHeight: 22, justifyContent: 'center' },
  rate: { minWidth: 36, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
});
