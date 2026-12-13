import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Pressable } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { Text } from '@/components/ui';
import { prepareAudioForPlayback } from '@/platform/audio';

import { VoiceNotePlayer } from './voice-note-player';

const mockPlayer = {
  playing: false,
  play: jest.fn(),
  pause: jest.fn(),
  replace: jest.fn(),
  setPlaybackRate: jest.fn(),
  seekTo: jest.fn<(seconds: number) => Promise<void>>(),
};
const mockStatus = { playing: false, isLoaded: true, duration: 20, currentTime: 3, didJustFinish: false };

jest.mock('expo-audio', () => ({
  useAudioPlayer: () => mockPlayer,
  useAudioPlayerStatus: () => mockStatus,
}));
jest.mock('react-native', () => {
  const native = jest.requireActual<typeof import('react-native')>('react-native');
  return new Proxy(native, { get: (target, key) => (key === 'Pressable' ? 'Pressable' : Reflect.get(target, key)) });
});
jest.mock('@expo/vector-icons/Ionicons', () => 'Ionicons');
jest.mock('@/components/ui', () => ({ Row: 'Row', Text: 'Text' }));
jest.mock('@/platform/audio', () => ({ prepareAudioForPlayback: jest.fn() }));
jest.mock('@/platform/error-log', () => ({ logError: jest.fn() }));
jest.mock('@/platform/media', () => ({ mediaExists: () => true }));
jest.mock('@/theme', () => ({ useTheme: () => ({ colors: {}, radii: {}, spacing: {} }) }));

let tree: ReactTestRenderer;
const control = (label: string) =>
  tree.root.findAllByType(Pressable).find((node) => node.props.accessibilityLabel === label)!;
const paint = () => create(<VoiceNotePlayer uri="file:///synthetic.m4a" durationMs={18_000} />);

beforeEach(() => {
  jest.clearAllMocks();
  mockPlayer.seekTo.mockResolvedValue(undefined);
  mockStatus.isLoaded = true;
  mockStatus.didJustFinish = false;
});

afterEach(() => {
  act(() => tree.unmount());
});

describe('voice playback controls', () => {
  it('cycles rate and applies it when starting a clip', async () => {
    act(() => {
      tree = paint();
    });
    act(() => control('سرعت پخش 1 برابر').props.onPress());
    expect(mockPlayer.setPlaybackRate).toHaveBeenLastCalledWith(1.5);
    await act(async () => control('پخش').props.onPress());
    expect(prepareAudioForPlayback).toHaveBeenCalledTimes(1);
    expect(mockPlayer.setPlaybackRate).toHaveBeenLastCalledWith(1.5);
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);
    act(() => control('سرعت پخش 1.5 برابر').props.onPress());
    expect(mockPlayer.setPlaybackRate).toHaveBeenLastCalledWith(2);
    act(() => control('سرعت پخش 2 برابر').props.onPress());
    expect(mockPlayer.setPlaybackRate).toHaveBeenLastCalledWith(1);
  });

  it('bounds seek targets, supports accessibility actions and reports failure', async () => {
    act(() => {
      tree = paint();
    });
    const scrub = () => control('جابه‌جایی در زمان وویس').props;
    act(() => scrub().onLayout({ nativeEvent: { layout: { width: 100 } } }));
    act(() => scrub().onPress({ nativeEvent: { locationX: 80 } }));
    expect(mockPlayer.seekTo).toHaveBeenLastCalledWith(16);
    act(() => scrub().onAccessibilityAction({ nativeEvent: { actionName: 'decrement' } }));
    expect(mockPlayer.seekTo).toHaveBeenLastCalledWith(0);
    mockPlayer.seekTo.mockRejectedValueOnce(new Error('Synthetic seek failure'));
    await act(async () => scrub().onPress({ nativeEvent: { locationX: 110 } }));
    expect(mockPlayer.seekTo).toHaveBeenLastCalledWith(20);
    expect(tree.root.findAllByType(Text).some((node) => node.props.children === 'جابه‌جایی انجام نشد')).toBe(true);
  });

  it('refuses early seek and catches a failed automatic rewind', async () => {
    mockStatus.isLoaded = false;
    act(() => {
      tree = paint();
    });
    const scrub = control('جابه‌جایی در زمان وویس').props;
    expect(scrub.disabled).toBe(true);
    act(() => scrub.onAccessibilityAction({ nativeEvent: { actionName: 'increment' } }));
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
    mockStatus.didJustFinish = true;
    mockPlayer.seekTo.mockRejectedValueOnce(new Error('Synthetic rewind failure'));
    await act(async () => tree.update(<VoiceNotePlayer uri="file:///synthetic.m4a" durationMs={18_000} />));
    expect(mockPlayer.pause).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).toHaveBeenLastCalledWith(0);
    expect(tree.root.findAllByType(Text).some((node) => node.props.children === 'پخش نشد')).toBe(true);
  });
});
