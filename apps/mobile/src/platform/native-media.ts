import { requireOptionalNativeModule } from 'expo';

import type { FileFingerprint } from './file-integrity';

type MediaBridge = {
  fingerprint(uri: string): Promise<FileFingerprint | null>;
  resize(uri: string, maxEdge: number, quality: number): Promise<{ uri: string; width: number; height: number } | null>;
};

export function nativeMedia() {
  return requireOptionalNativeModule<MediaBridge>('MedosMedia');
}
