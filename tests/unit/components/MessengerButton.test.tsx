// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { MessengerButton } from '@/components/public/MessengerButton';
import { makeSettings } from '../fixtures';

test('ko shows only KakaoTalk', () => {
  render(<MessengerButton locale="ko" settings={makeSettings({ kakaoChannelUrl: 'https://pf.kakao.com/_abc/chat', whatsappNumber: '821012345678' })} />);
  expect(screen.getByRole('link', { name: /카카오톡/ })).toHaveAttribute('href', 'https://pf.kakao.com/_abc/chat');
  expect(screen.queryByRole('link', { name: /WhatsApp/i })).toBeNull();
});

test('en shows only WhatsApp', () => {
  render(<MessengerButton locale="en" settings={makeSettings({ whatsappNumber: '821012345678' })} />);
  expect(screen.getByRole('link', { name: /WhatsApp/i })).toHaveAttribute('href', 'https://wa.me/821012345678');
  expect(screen.queryByRole('link', { name: /카카오톡|KakaoTalk/ })).toBeNull();
});

test('renders nothing when the link for that locale is empty', () => {
  const { container } = render(<MessengerButton locale="en" settings={makeSettings({ whatsappNumber: '' })} />);
  expect(container).toBeEmptyDOMElement();
});
