import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { ErrorNotice } from '@/components/error-notice';
import { Badge, Button, Text } from '@/components/ui';

import { BackupScreen } from './backup-screen';
import { hasBackupKey } from './keys';

jest.mock('@/components/error-notice', () => ({ ErrorNotice: 'ErrorNotice' }));

jest.mock('@/components/ui', () =>
  Object.fromEntries(
    [
      'Badge',
      'Button',
      'Card',
      'Column',
      'Divider',
      'Input',
      'Row',
      'Screen',
      'SectionHeader',
      'Segmented',
      'Text',
      'Toggle',
    ].map((name) => [name, name]),
  ),
);
jest.mock('@/components/feedback', () => ({ alertError: jest.fn(), notify: jest.fn() }));
jest.mock('@/components/prompt-modal', () => ({ PromptModal: 'PromptModal' }));
jest.mock('@/components/use-now', () => ({ useNow: () => Date.parse('2026-01-01T00:00:00.000Z') }));
jest.mock('@/features/attachments/media-inventory-review', () => ({ MediaInventoryReview: 'MediaInventoryReview' }));
jest.mock('@/db/settings', () => ({
  defineSetting: (key: string, _schema: unknown, value: unknown) => ({ key, defaultValue: value }),
  writeSetting: jest.fn(),
}));
const mockRetry = jest.fn();
let mockSettingsFailure = false;
jest.mock('@/db/use-setting', () => ({
  useSetting: (setting: { key: string; defaultValue: unknown }) =>
    mockSettingsFailure && setting.key === 'backup.folderUri'
      ? { loaded: false, error: new Error('Synthetic read failure'), retry: mockRetry }
      : { loaded: true, value: setting.defaultValue },
}));
jest.mock('@/db/use-live', () => ({
  useLive: () => ({
    data: [
      ...['cache', null, 'content://example/tree/backup'].map((destination, i) => ({
        id: 'synthetic-' + i,
        trigger: 'manual',
        status: 'success',
        startedAt: new Date('2026-01-01T00:00:00.000Z'),
        destination,
      })),
      {
        id: 'synthetic',
        trigger: 'manual',
        status: 'failed',
        startedAt: new Date('2026-01-01T00:00:00.000Z'),
        errorText: 'SYNTHETIC_LEGACY_BACKUP_CANARY before params: other',
        sizeBytes: null,
      },
    ],
  }),
}));
jest.mock('./engine', () => ({ backupHistoryQuery: jest.fn(), openBackupFolder: () => null }));
jest.mock('./keys', () => ({
  hasBackupKey: jest.fn(async () => true),
  checkBackupPassphrase: jest.fn(),
  setBackupPassphrase: jest.fn(),
}));
jest.mock('@/theme', () => ({ useTheme: () => ({ colors: {}, radii: {}, spacing: {} }) }));
let tree: ReactTestRenderer;
afterEach(async () => {
  mockSettingsFailure = false;
  await act(async () => tree?.unmount());
});
describe('backup read failures', () => {
  it('offers retry instead of an endless spinner on settings failure', async () => {
    mockSettingsFailure = true;
    await act(async () => {
      tree = create(<BackupScreen />);
    });
    const error = tree.root.findAllByType(ErrorNotice).find((n) => n.props.error)!;
    expect(error.props.what).toBe('تنظیمات بکاپ');
    error.props.onRetry();
    expect(mockRetry).toHaveBeenCalledTimes(1);
    expect(tree.root.findAllByType(Button).some((n) => n.props.label === 'بکاپ کامل الان')).toBe(false);
  });

  it('keeps restore available on key failure and recovers after retry', async () => {
    jest.mocked(hasBackupKey).mockRejectedValueOnce(new Error('Synthetic key failure'));
    await act(async () => {
      tree = create(<BackupScreen />);
    });
    const error = tree.root.findAllByType(ErrorNotice).find((n) => n.props.error)!;
    expect(error.props.what).toBe('کلید بکاپ');
    const buttons = () => tree.root.findAllByType(Button).map((n) => n.props.label);
    expect(buttons()).toContain('انتخاب فایل بکاپ');
    expect(buttons()).not.toContain('بکاپ کامل الان');
    await act(async () => error.props.onRetry());
    expect(buttons()).toContain('بکاپ کامل الان');
  });
});

describe('backup history', () => {
  it('distinguishes packaging from an actual folder copy, even with missing legacy destinations', async () => {
    await act(async () => {
      tree = create(<BackupScreen />);
    });
    const badges = tree.root.findAllByType(Badge).map((n) => [n.props.label, n.props.tone]);
    expect(badges).toContainEqual(['بدون کپی در پوشه', 'warning']);
    expect(badges).toContainEqual(['مقصد نامشخص', 'warning']);
    expect(badges).toContainEqual(['کپی در پوشه', 'success']);
    expect(badges.filter(([, tone]) => tone === 'success')).toHaveLength(1);
  });
  it('retains the failure row without rendering untrusted persisted text', async () => {
    await act(async () => {
      tree = create(<BackupScreen />);
    });
    const text = tree.root
      .findAllByType(Text)
      .map((node) => node.props.children)
      .join(' ');
    expect(text).not.toContain('SYNTHETIC_LEGACY_BACKUP_CANARY');
    expect(text).toContain('خطای فنی رخ داد؛ دوباره تلاش کنید.');
  });
});
