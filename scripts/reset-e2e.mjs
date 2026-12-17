// E2E 테스트 전에 로컬 테스트 데이터를 지워서 매번 샘플 데이터로 시작한다.
import { rmSync } from 'node:fs';
rmSync('.data/e2e', { recursive: true, force: true });
rmSync('public/uploads-dev/e2e', { recursive: true, force: true });
