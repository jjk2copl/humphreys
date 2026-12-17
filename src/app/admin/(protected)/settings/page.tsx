import { loadAdminData } from '@/lib/data/server';
import { SettingsForm } from '@/components/admin/SettingsForm';

export const instant = false;
export const metadata = { title: '설정' };

export default async function SettingsPage() {
  const settings = await (await loadAdminData()).settings.get();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">설정</h1>
      <SettingsForm settings={settings} />
    </div>
  );
}
