// @vitest-environment jsdom
import { render, screen, fireEvent } from '@testing-library/react';
import { PhotoCarousel } from '@/components/public/PhotoCarousel';

const labels = { prev: '이전 사진', next: '다음 사진', noPhoto: '사진 준비 중' };

test('no photos → single placeholder, no nav buttons', () => {
  render(<PhotoCarousel photos={[]} alt="집" labels={labels} />);
  expect(screen.getByRole('img')).toHaveAttribute('src', expect.stringContaining('placeholder'));
  expect(screen.queryByRole('button')).toBeNull();
});

test('single photo → no nav buttons', () => {
  render(<PhotoCarousel photos={['/a.jpg']} alt="집" labels={labels} />);
  expect(screen.queryByRole('button')).toBeNull();
});

test('next/prev cycles photos', () => {
  render(<PhotoCarousel photos={['/a.jpg', '/b.jpg', '/c.jpg']} alt="집" labels={labels} />);
  const img = () => screen.getByRole('img').getAttribute('src');
  expect(img()).toBe('/a.jpg');
  fireEvent.click(screen.getByRole('button', { name: '다음 사진' }));
  expect(img()).toBe('/b.jpg');
  fireEvent.click(screen.getByRole('button', { name: '다음 사진' }));
  fireEvent.click(screen.getByRole('button', { name: '다음 사진' }));
  expect(img()).toBe('/a.jpg');
  fireEvent.click(screen.getByRole('button', { name: '이전 사진' }));
  expect(img()).toBe('/c.jpg');
  expect(screen.getByText('3 / 3')).toBeInTheDocument();
});
