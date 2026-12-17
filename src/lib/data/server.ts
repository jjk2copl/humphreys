import { connection } from 'next/server';
import { getData } from './index';
import type { DataBackend } from './types';

/** 페이지에서 쓰는 데이터 접근. 빌드 시점에 미리 읽혀 고정되지 않도록 요청을 기다린다. */
export async function loadData(): Promise<DataBackend> {
  await connection();
  return getData();
}
