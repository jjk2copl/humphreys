'use client';

import { useActionState, useState, useTransition, type ReactNode } from 'react';
import { saveListingAction, translateAction, type SaveState } from '@/app/admin/listing-actions';
import { getDictionary } from '@/lib/i18n';
import { defaultShowOnEnglish } from '@/lib/listings/validate';
import { BUILDING_TYPES, DEAL_TYPES, DIRECTIONS, OPTION_KEYS, type DealType, type Listing, type ListingInput } from '@/lib/listings/types';
import { LocationPicker } from './LocationPicker';
import { PhotoUploader } from './PhotoUploader';

const ko = getDictionary('ko');
const STATUS_LABEL = { published: '공개', hidden: '숨김', completed: '거래 완료' } as const;
const input = 'w-full rounded-md border border-line bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-pine aria-[invalid=true]:border-red-600';

type Key = keyof ListingInput;
type Errors = SaveState['errors'];

function Field({ name, label, errors, children, hint }: { name: Key; label: string; errors: Errors; children: (id: string, invalid: boolean) => ReactNode; hint?: string }) {
  const id = `f-${name}`;
  const err = errors?.[name];
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm text-stone">{label}</label>
      {children(id, !!err)}
      {hint && <p className="mt-1 text-xs text-stone">{hint}</p>}
      {err && <p className="mt-1 text-sm font-semibold text-red-700">{err}</p>}
    </div>
  );
}

const str = (v: unknown) => (v == null ? '' : String(v));

export function ListingForm({ listing }: { listing?: Listing }) {
  const isNew = !listing;
  const [state, formAction, saving] = useActionState<SaveState, FormData>(saveListingAction, {});
  const [, startTransition] = useTransition();
  const errors = state.errors;

  const [dealType, setDealType] = useState<DealType>(listing?.dealType ?? 'monthly');
  const [showOnEnglish, setShowOnEnglish] = useState(listing?.showOnEnglish ?? true);
  const [enTouched, setEnTouched] = useState(!isNew);
  const [text, setText] = useState({
    titleKo: listing?.titleKo ?? '', descriptionKo: listing?.descriptionKo ?? '', neighborhoodKo: listing?.neighborhoodKo ?? '',
    titleEn: listing?.titleEn ?? '', descriptionEn: listing?.descriptionEn ?? '', neighborhoodEn: listing?.neighborhoodEn ?? '',
  });
  const [pos, setPos] = useState({ lat: str(listing?.lat), lng: str(listing?.lng) });
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState('');

  const setT = (k: keyof typeof text) => (e: { target: { value: string } }) => setText((t) => ({ ...t, [k]: e.target.value }));

  async function translate() {
    setTranslateError('');
    if ((text.titleEn || text.descriptionEn || text.neighborhoodEn) && !confirm('영어 내용을 덮어씁니다. 계속할까요?')) return;
    setTranslating(true);
    const res = await translateAction([text.titleKo, text.descriptionKo, text.neighborhoodKo]);
    setTranslating(false);
    if (!res.ok) return setTranslateError(res.error);
    const [titleEn, descriptionEn, neighborhoodEn] = res.texts;
    setText((t) => ({ ...t, titleEn, descriptionEn, neighborhoodEn }));
  }

  const num = (name: Key, label: string, opts: { hint?: string; decimal?: boolean } = {}) => (
    <Field name={name} label={label} errors={errors} hint={opts.hint}>
      {(id, invalid) => (
        <input id={id} name={name} inputMode={opts.decimal ? 'decimal' : 'numeric'} defaultValue={str(listing?.[name])} aria-invalid={invalid} className={input} />
      )}
    </Field>
  );

  const section = 'space-y-4 rounded-md border border-line bg-white p-5';
  const grid = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
      className="space-y-6"
    >
      {listing && <input type="hidden" name="number" value={listing.number} />}

      <section className={section}>
        <h2 className="font-bold">거래 정보</h2>
        <div className={grid}>
          <Field name="dealType" label="거래 유형" errors={errors}>
            {(id) => (
              <select
                id={id}
                name="dealType"
                value={dealType}
                onChange={(e) => {
                  const d = e.target.value as DealType;
                  setDealType(d);
                  if (!enTouched) setShowOnEnglish(defaultShowOnEnglish(d));
                }}
                className={input}
              >
                {DEAL_TYPES.map((t) => <option key={t} value={t}>{ko.dealTypes[t]}</option>)}
              </select>
            )}
          </Field>
          <Field name="status" label="상태" errors={errors}>
            {(id) => (
              <select id={id} name="status" defaultValue={listing?.status ?? 'published'} className={input}>
                {(Object.keys(STATUS_LABEL) as (keyof typeof STATUS_LABEL)[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            )}
          </Field>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="showOnEnglish"
                checked={showOnEnglish}
                onChange={(e) => { setShowOnEnglish(e.target.checked); setEnTouched(true); }}
                className="h-5 w-5 accent-pine"
              />
              영어 사이트에 표시
            </label>
          </div>
        </div>
        <div className={grid}>
          {num('depositKrw', '보증금(원)')}
          {dealType === 'monthly' ? (
            <>
              {num('monthlyRentKrw', '월세(원)')}
              {num('monthlyRentUsd', '월세(달러, 선택)', { hint: '집주인이 달러로 정한 경우에만' })}
            </>
          ) : (
            num('priceKrw', '전세금/매매가(원)')
          )}
          {num('maintenanceFeeKrw', '관리비(원)')}
        </div>
      </section>

      <section className={section}>
        <h2 className="font-bold">집 정보 (법정 표시 항목)</h2>
        <div className={grid}>
          {num('exclusiveAreaM2', '전용 면적(㎡)', { decimal: true })}
          {num('supplyAreaM2', '공급 면적(㎡, 선택)', { decimal: true })}
          <Field name="buildingType" label="건물 종류" errors={errors}>
            {(id) => (
              <select id={id} name="buildingType" defaultValue={listing?.buildingType ?? 'apartment'} className={input}>
                {BUILDING_TYPES.map((b) => <option key={b} value={b}>{ko.buildingTypes[b]}</option>)}
              </select>
            )}
          </Field>
          {num('rooms', '방 개수')}
          {num('bathrooms', '욕실 개수')}
          {num('floor', '층', { hint: '반지하는 -1' })}
          {num('totalFloors', '총 층수')}
          <Field name="direction" label="방향" errors={errors}>
            {(id) => (
              <select id={id} name="direction" defaultValue={listing?.direction ?? 'S'} className={input}>
                {DIRECTIONS.map((d) => <option key={d} value={d}>{ko.directions[d]}</option>)}
              </select>
            )}
          </Field>
          {num('parkingSpaces', '주차 대수')}
          <Field name="approvalDate" label="사용승인일" errors={errors}>
            {(id, invalid) => <input id={id} name="approvalDate" type="date" defaultValue={listing?.approvalDate} aria-invalid={invalid} className={input} />}
          </Field>
          <Field name="availableFrom" label="입주 가능일(비우면 즉시)" errors={errors}>
            {(id, invalid) => <input id={id} name="availableFrom" type="date" defaultValue={listing?.availableFrom} aria-invalid={invalid} className={input} />}
          </Field>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm text-stone">옵션</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {OPTION_KEYS.map((o) => (
              <label key={o} className="flex items-center gap-2">
                <input type="checkbox" name="options" value={o} defaultChecked={listing?.options.includes(o)} className="h-4 w-4 accent-pine" />
                {ko.options[o]}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className={section}>
        <h2 className="font-bold">위치</h2>
        <div className={grid}>
          <Field name="exactAddress" label="정확한 주소(관리자만 봄)" errors={errors}>
            {(id, invalid) => <input id={id} name="exactAddress" defaultValue={listing?.exactAddress} aria-invalid={invalid} className={input} />}
          </Field>
          <Field name="nearestGate" label="가까운 게이트(영어로)" errors={errors}>
            {(id, invalid) => <input id={id} name="nearestGate" defaultValue={listing?.nearestGate} placeholder="예: Main Gate" aria-invalid={invalid} className={input} />}
          </Field>
          {num('minutesToGate', '게이트까지(분)')}
        </div>
        <p className="text-sm text-stone">지도를 클릭하면 위치가 정해집니다. 사이트에는 약 300m 범위로 흐리게 표시됩니다.</p>
        <div className="h-72 overflow-hidden rounded-md border border-line">
          <LocationPicker
            lat={pos.lat === '' || Number.isNaN(Number(pos.lat)) ? null : Number(pos.lat)}
            lng={pos.lng === '' || Number.isNaN(Number(pos.lng)) ? null : Number(pos.lng)}
            onPick={(lat, lng) => setPos({ lat: String(lat), lng: String(lng) })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="lat" label="위도" errors={errors}>
            {(id, invalid) => <input id={id} name="lat" inputMode="decimal" value={pos.lat} onChange={(e) => setPos((p) => ({ ...p, lat: e.target.value }))} aria-invalid={invalid} className={input} />}
          </Field>
          <Field name="lng" label="경도" errors={errors}>
            {(id, invalid) => <input id={id} name="lng" inputMode="decimal" value={pos.lng} onChange={(e) => setPos((p) => ({ ...p, lng: e.target.value }))} aria-invalid={invalid} className={input} />}
          </Field>
        </div>
      </section>

      <section className={section}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold">소개 글</h2>
          <button type="button" onClick={translate} disabled={translating} className="rounded-md border border-pine px-4 py-2 font-semibold text-pine hover:bg-pine/10 disabled:opacity-60">
            {translating ? '번역 중…' : '영어 자동 번역'}
          </button>
        </div>
        {translateError && <p role="alert" className="text-sm font-semibold text-red-700">{translateError}</p>}
        <p className="text-sm text-stone">한국어를 쓰고 자동 번역을 누르면 영어 칸이 채워집니다. 영어는 저장 전에 직접 고칠 수 있습니다.</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <Field name="neighborhoodKo" label="동네(한국어)" errors={errors}>
              {(id, invalid) => <input id={id} name="neighborhoodKo" value={text.neighborhoodKo} onChange={setT('neighborhoodKo')} placeholder="예: 안정리" aria-invalid={invalid} className={input} />}
            </Field>
            <Field name="titleKo" label="제목(한국어)" errors={errors}>
              {(id, invalid) => <input id={id} name="titleKo" value={text.titleKo} onChange={setT('titleKo')} aria-invalid={invalid} className={input} />}
            </Field>
            <Field name="descriptionKo" label="설명(한국어)" errors={errors}>
              {(id, invalid) => <textarea id={id} name="descriptionKo" rows={7} value={text.descriptionKo} onChange={setT('descriptionKo')} aria-invalid={invalid} className={input} />}
            </Field>
          </div>
          <div className="space-y-4">
            <Field name="neighborhoodEn" label="동네(영어)" errors={errors}>
              {(id, invalid) => <input id={id} name="neighborhoodEn" value={text.neighborhoodEn} onChange={setT('neighborhoodEn')} placeholder="e.g. Anjeong-ri" aria-invalid={invalid} className={input} />}
            </Field>
            <Field name="titleEn" label="제목(영어)" errors={errors}>
              {(id, invalid) => <input id={id} name="titleEn" value={text.titleEn} onChange={setT('titleEn')} aria-invalid={invalid} className={input} />}
            </Field>
            <Field name="descriptionEn" label="설명(영어)" errors={errors}>
              {(id, invalid) => <textarea id={id} name="descriptionEn" rows={7} value={text.descriptionEn} onChange={setT('descriptionEn')} aria-invalid={invalid} className={input} />}
            </Field>
          </div>
        </div>
      </section>

      <section className={section}>
        <h2 className="font-bold">사진</h2>
        <PhotoUploader initial={listing?.photos ?? []} error={errors?.photos} />
      </section>

      <div className="sticky bottom-0 flex items-center gap-4 border-t border-line bg-rice/95 py-4">
        <button type="submit" disabled={saving} className="rounded-md bg-pine px-8 py-3 font-semibold text-white hover:bg-pine-dark disabled:opacity-60">
          {saving ? '저장 중…' : '저장'}
        </button>
        {state.formError && <p role="alert" className="font-semibold text-red-700">{state.formError}</p>}
      </div>
    </form>
  );
}
