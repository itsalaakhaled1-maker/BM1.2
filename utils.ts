export const USER_TYPES = [
  'طالب',
  'موظف',
  'باحث',
  'جهة حكومية',
  'شركة',
];
export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

export function generateRefNum(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `BM-${year}-${random}`;
}

export function extractJsonFromText(text: string): any {
  try {
    // Try to find JSON object in text
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    // Try parsing the whole text
    return JSON.parse(text);
  } catch (e) {
    console.error('Failed to parse JSON:', e);
    return null;
  }
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export const SECTORS = [
  'حكومي وخدمات عامة',
  'نقل ومواصلات',
  'تكنولوجيا مالية وبنوك',
  'رعاية صحية',
  'أتمتة وذكاء اصطناعي',
  'إدارة شكاوى ورقابة',
  'تعليم وتدريب',
  'عقارات وبنية تحتية',
  'طاقة وبيئة',
  'آخر',
];

export const STEPS = [
  { id: 0, label: 'الفكرة والمستندات', icon: '💡' },
  { id: 1, label: 'أفضل الممارسات العالمية', icon: '🌍' },
  { id: 2, label: 'مؤشرات الأداء', icon: '📊' },
  { id: 3, label: 'التقرير المؤسسي الكامل', icon: '📋' },
];
