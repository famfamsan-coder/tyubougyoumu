/**
 * 今日の日付を YYYY-MM-DD 形式で返す
 */
export function today(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * 日付文字列を日本語表示用にフォーマット
 */
export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * 日時文字列を日本語表示用にフォーマット
 */
export function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleString("ja-JP", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * YYYY-MM 形式で年月を返す
 */
export function currentYearMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * 月の日数を返す
 */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/**
 * classNames ユーティリティ
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * OODAステータスの日本語ラベル
 */
export const OODA_STATUS_LABELS: Record<string, string> = {
  observe: "観察",
  orient: "状況判断",
  decide: "意思決定",
  act: "実行",
  completed: "完了",
  reloop: "再ループ",
};

/**
 * OODAカテゴリの日本語ラベル
 */
export const OODA_CATEGORY_LABELS: Record<string, string> = {
  hygiene: "衛生",
  quality: "品質",
  safety: "安全",
  efficiency: "効率化",
  other: "その他",
};

/**
 * 清掃ステータスの日本語ラベル
 */
export const CLEANING_STATUS_LABELS: Record<string, string> = {
  pending: "未実施",
  completed: "完了",
  incomplete: "未完了",
  carried_over: "持ち越し",
};

/**
 * 優先度の日本語ラベル
 */
export const PRIORITY_LABELS: Record<string, string> = {
  normal: "通常",
  important: "重要",
  urgent: "緊急",
};
