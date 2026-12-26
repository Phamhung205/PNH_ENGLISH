/**
 * Tiện ích xử lý placeholder dạng {{1}}, {{2}} ... dùng cho Reading Part 4/5,
 * Listening Part 2 (điền khuyết, ghi chú).
 */

const PLACEHOLDER_PATTERN = /\{\{\s*(\d+)\s*\}\}/g;

/** Trả về danh sách chỉ số placeholder theo thứ tự xuất hiện, đã loại trùng. */
export function parsePlaceholderIndices(text: string): number[] {
  const found: number[] = [];
  if (!text) return found;
  let match: RegExpExecArray | null;
  const pattern = new RegExp(PLACEHOLDER_PATTERN);
  while ((match = pattern.exec(text)) !== null) {
    const value = Number.parseInt(match[1], 10);
    if (!Number.isNaN(value) && !found.includes(value)) {
      found.push(value);
    }
  }
  return found.sort((a, b) => a - b);
}

/** Phát hiện các placeholder sai định dạng, ví dụ: {{}}, {{a}}, {{ }}. */
export function findMalformedPlaceholders(text: string): string[] {
  if (!text) return [];
  const results: string[] = [];
  const malformed = /\{\{[^}]*\}\}/g;
  let match: RegExpExecArray | null;
  while ((match = malformed.exec(text)) !== null) {
    if (!/^\{\{\s*\d+\s*\}\}$/.test(match[0])) {
      results.push(match[0]);
    }
  }
  const openBraces = (text.match(/\{\{/g) ?? []).length;
  const closeBraces = (text.match(/\}\}/g) ?? []).length;
  if (openBraces !== closeBraces) {
    results.push('Số lượng dấu {{ và }} không khớp');
  }
  return results;
}

/**
 * Đồng bộ danh sách gap với các placeholder hiện có trong văn bản.
 * - Giữ nguyên dữ liệu của gap còn tồn tại.
 * - Bổ sung gap mới cho placeholder chưa có dữ liệu.
 * - Trả về cả danh sách gap bị loại bỏ (đã bị xoá khỏi văn bản).
 */
export function reconcileGaps<T extends { index: number }>(
  text: string,
  gaps: T[],
  createGap: (index: number) => T
): { gaps: T[]; removed: T[]; added: number[] } {
  const indices = parsePlaceholderIndices(text);
  const existing = new Map<number, T>();
  gaps.forEach((gap) => existing.set(gap.index, gap));

  const next: T[] = [];
  const added: number[] = [];
  indices.forEach((index) => {
    if (existing.has(index)) {
      next.push(existing.get(index) as T);
      existing.delete(index);
    } else {
      next.push(createGap(index));
      added.push(index);
    }
  });

  const removed = Array.from(existing.values());
  return { gaps: next, removed, added };
}
