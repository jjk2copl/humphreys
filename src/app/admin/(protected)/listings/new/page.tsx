import { ListingForm } from '@/components/admin/ListingForm';

export const metadata = { title: '새 매물 등록' };

export default function NewListingPage() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">새 매물 등록</h1>
      <ListingForm />
    </div>
  );
}
