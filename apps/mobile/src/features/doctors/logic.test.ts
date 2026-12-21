import { expect, it } from '@jest/globals';

import { contactPatch } from './logic';

it('fills a selected phone slot without overwriting names, numbers or guessing extensions', () => {
  const blank = { firstName: '', lastName: '', phone: '', phoneAlt: '', officePhone: '' };
  const selected = { name: 'Dr. Test Example', phone: '+1 202 555 0100' };
  expect(contactPatch(blank, selected, 'phone')).toEqual({
    firstName: 'Test',
    lastName: 'Example',
    phone: '+12025550100',
  });
  const existing = { ...blank, lastName: 'Existing', phone: '100' };
  expect(contactPatch(existing, selected, 'phoneAlt')).toEqual({ phoneAlt: '+12025550100' });
  expect(contactPatch(existing, selected, 'phone')).toBeNull();
  expect(contactPatch(existing, { ...selected, phone: '۱۰۰' }, 'phoneAlt')).toBeNull();
  expect(contactPatch(existing, { ...selected, phone: '123;45' }, 'phoneAlt')).toBeNull();
});
