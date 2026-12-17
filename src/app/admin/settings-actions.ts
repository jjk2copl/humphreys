'use server';

import { getData } from '@/lib/data';
import { parseSettingsForm } from '@/lib/listings/validate';
import { requireAdmin } from '@/lib/auth/require';

export type SettingsState = { errors?: Record<string, string>; saved?: number };

export async function saveSettingsAction(_prev: SettingsState, fd: FormData): Promise<SettingsState> {
  await requireAdmin();
  const parsed = parseSettingsForm(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  await getData().settings.update(parsed.value);
  return { saved: Date.now() };
}
