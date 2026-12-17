import { connection } from 'next/server';
import { requireAdmin } from '@/lib/auth/require';
import { getData } from './index';
import type { DataBackend } from './types';

/** 페이지에서 쓰는 데이터 접근. 빌드 시점에 미리 읽혀 고정되지 않도록 요청을 기다린다. */
export async function loadData(): Promise<DataBackend> {
  await connection();
  return getData();
}

/** 관리자 페이지 전용 데이터 접근. 로그인하지 않았으면 데이터를 읽기 전에 로그인 화면으로 보낸다. */
export async function loadAdminData(): Promise<DataBackend> {
  await requireAdmin();
  return loadData();
}
