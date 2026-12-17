// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { Footer } from '@/components/public/Footer';
import { makeSettings } from '../fixtures';

test('Footer shows legal office info', () => {
  const s = makeSettings();
  render(<Footer locale="ko" settings={s} />);
  for (const v of [s.officeName, s.registrationNumber, s.brokerName, s.officeAddress, s.phone, s.email]) {
    expect(screen.getByText(v, { exact: false })).toBeInTheDocument();
  }
});
