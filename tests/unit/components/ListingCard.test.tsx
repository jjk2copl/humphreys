// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { ListingCard } from '@/components/public/ListingCard';
import { pub } from '../fixtures';

test('ListingCard without photos shows placeholder', () => {
  render(<ListingCard listing={pub({ photos: [] })} locale="ko" krwPerUsd={1400} />);
  expect(screen.getByRole('img')).toHaveAttribute('src', expect.stringContaining('placeholder'));
});

test('ListingCard links to locale detail page and shows number, title, price, gate', () => {
  render(<ListingCard listing={pub({ number: 3, monthlyRentUsd: 1650 })} locale="en" krwPerUsd={1400} />);
  expect(screen.getByRole('link')).toHaveAttribute('href', '/en/listings/3');
  expect(screen.getByText('#3')).toBeInTheDocument();
  expect(screen.getByText('3BR apartment in Anjeong-ri')).toBeInTheDocument();
  expect(screen.getByText('$1,650/mo')).toBeInTheDocument();
  expect(screen.getByText('About 10 min to Main Gate')).toBeInTheDocument();
});
