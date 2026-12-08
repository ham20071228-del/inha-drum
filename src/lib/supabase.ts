import { createClient, type PostgrestError } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ujiobqnxtwsbesnutwvi.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_8nwyCX7t_dPjToHDy1JpRg_WUjtow0w';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface Listing {
  id: string;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string;
  image_url: string;
  created_at: string;
}

export interface NewListingInput {
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string;
  image_url: string;
}

export interface UpdateListingInput {
  title?: string;
  price_krw?: number;
  category?: string;
  seller_name?: string;
  campus_zone?: string;
  urgency_badge?: string;
  image_url?: string;
}

export interface SupabaseErrorDetail {
  operation: 'fetchListings' | 'createListing' | 'updateListing' | 'deleteListing' | 'realtime';
  message: string;
  code?: string;
  details?: string;
  hint?: string;
  timestamp: string;
}

export const LISTING_COLUMNS =
  'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at';

export function formatPriceKRW(price_krw: number | string | null | undefined): string {
  const numeric = Number(price_krw ?? 0);
  const safeValue = Number.isFinite(numeric) ? Math.max(0, Math.round(numeric)) : 0;
  return `${Number(safeValue).toLocaleString('ko-KR')}원`;
}

export function formatDateTimeKR(created_at: string | null | undefined): string {
  if (!created_at) return '방금 전';
  const date = new Date(created_at);
  if (Number.isNaN(date.getTime())) return '방금 전';
  return date.toLocaleString('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function toErrorDetail(
  operation: SupabaseErrorDetail['operation'],
  err: PostgrestError | Error | unknown,
): SupabaseErrorDetail {
  console.error(`[Supabase:${operation}]`, err);
  if (err && typeof err === 'object' && 'message' in err) {
    const pgErr = err as Partial<PostgrestError>;
    return {
      operation,
      message: String(pgErr.message || '알 수 없는 Supabase 오류가 발생했습니다.'),
      code: pgErr.code ? String(pgErr.code) : undefined,
      details: pgErr.details ? String(pgErr.details) : undefined,
      hint: pgErr.hint ? String(pgErr.hint) : undefined,
      timestamp: new Date().toLocaleTimeString('ko-KR'),
    };
  }
  return {
    operation,
    message: 'Supabase 요청 처리 중 예기치 않은 오류가 발생했습니다.',
    timestamp: new Date().toLocaleTimeString('ko-KR'),
  };
}

export async function fetchListings(): Promise<{
  data: Listing[] | null;
  error: SupabaseErrorDetail | null;
}> {
  try {
    const { data, error } = await supabase
      .from('listings')
      .select(LISTING_COLUMNS)
      .order('created_at', { ascending: false });

    if (error) {
      return { data: null, error: toErrorDetail('fetchListings', error) };
    }

    const normalized = (data ?? []).map((row) => ({
      id: String(row.id),
      title: String(row.title ?? ''),
      price_krw: Number(row.price_krw ?? 0),
      category: String(row.category ?? ''),
      seller_name: String(row.seller_name ?? ''),
      campus_zone: String(row.campus_zone ?? ''),
      urgency_badge: String(row.urgency_badge ?? ''),
      image_url: String(row.image_url ?? ''),
      created_at: String(row.created_at ?? new Date().toISOString()),
    }));

    return { data: normalized, error: null };
  } catch (err) {
    return { data: null, error: toErrorDetail('fetchListings', err) };
  }
}

export async function createListing(input: NewListingInput): Promise<{
  data: Listing | null;
  error: SupabaseErrorDetail | null;
}> {
  try {
    const payload = {
      title: input.title.trim(),
      price_krw: Math.max(0, Math.round(Number(input.price_krw))),
      category: input.category.trim(),
      seller_name: input.seller_name.trim(),
      campus_zone: input.campus_zone.trim(),
      urgency_badge: input.urgency_badge.trim(),
      image_url: input.image_url.trim(),
    };

    const { data, error } = await supabase
      .from('listings')
      .insert([payload])
      .select(LISTING_COLUMNS)
      .single();

    if (error) {
      return { data: null, error: toErrorDetail('createListing', error) };
    }

    return {
      data: data
        ? {
            id: String(data.id),
            title: String(data.title ?? ''),
            price_krw: Number(data.price_krw ?? 0),
            category: String(data.category ?? ''),
            seller_name: String(data.seller_name ?? ''),
            campus_zone: String(data.campus_zone ?? ''),
            urgency_badge: String(data.urgency_badge ?? ''),
            image_url: String(data.image_url ?? ''),
            created_at: String(data.created_at ?? new Date().toISOString()),
          }
        : null,
      error: null,
    };
  } catch (err) {
    return { data: null, error: toErrorDetail('createListing', err) };
  }
}

export async function updateListing(
  id: string,
  updates: UpdateListingInput,
): Promise<{
  data: Listing | null;
  error: SupabaseErrorDetail | null;
}> {
  try {
    const payload: Record<string, string | number> = {};
    if (updates.title !== undefined) payload.title = updates.title.trim();
    if (updates.price_krw !== undefined) {
      payload.price_krw = Math.max(0, Math.round(Number(updates.price_krw)));
    }
    if (updates.category !== undefined) payload.category = updates.category.trim();
    if (updates.seller_name !== undefined) payload.seller_name = updates.seller_name.trim();
    if (updates.campus_zone !== undefined) payload.campus_zone = updates.campus_zone.trim();
    if (updates.urgency_badge !== undefined) payload.urgency_badge = updates.urgency_badge.trim();
    if (updates.image_url !== undefined) payload.image_url = updates.image_url.trim();

    const { data, error } = await supabase
      .from('listings')
      .update(payload)
      .eq('id', id)
      .select(LISTING_COLUMNS)
      .single();

    if (error) {
      return { data: null, error: toErrorDetail('updateListing', error) };
    }

    return {
      data: data
        ? {
            id: String(data.id),
            title: String(data.title ?? ''),
            price_krw: Number(data.price_krw ?? 0),
            category: String(data.category ?? ''),
            seller_name: String(data.seller_name ?? ''),
            campus_zone: String(data.campus_zone ?? ''),
            urgency_badge: String(data.urgency_badge ?? ''),
            image_url: String(data.image_url ?? ''),
            created_at: String(data.created_at ?? new Date().toISOString()),
          }
        : null,
      error: null,
    };
  } catch (err) {
    return { data: null, error: toErrorDetail('updateListing', err) };
  }
}

export async function deleteListing(id: string): Promise<{
  success: boolean;
  error: SupabaseErrorDetail | null;
}> {
  try {
    const { error } = await supabase.from('listings').delete().eq('id', id);

    if (error) {
      return { success: false, error: toErrorDetail('deleteListing', error) };
    }

    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: toErrorDetail('deleteListing', err) };
  }
}

export function subscribeToListings(onChange: () => void): () => void {
  const channel = supabase
    .channel('listings-sync-channel')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'listings' },
      () => {
        onChange();
      },
    )
    .subscribe((status) => {
      if (status === 'CHANNEL_ERROR') {
        console.warn('[Supabase:realtime] 실시간 채널 구독이 비활성화되었거나 오류가 발생했습니다.');
      }
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}
