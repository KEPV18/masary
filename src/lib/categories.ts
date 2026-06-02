// Arabic-first categories for Egyptian market
export const CATEGORIES: Record<string, { emoji: string; ar: string; keywords: string[] }> = {
  food: { emoji: '🍽️', ar: 'أكل', keywords: ['قهوة', 'فول', 'كشري', 'شاورما', 'بيتزا', 'مطعم', 'أكل', 'غداء', 'عشاء', 'فطار', 'سناكس', 'شيبسي', 'مانجا', 'لب', 'كريب', 'بطاطس', 'كبدة', 'جبن'] },
  grocery: { emoji: '🛒', ar: 'بقالة', keywords: ['سوبرماركت', 'بقالة', 'خضار', 'فاكهة', 'لحوم', 'جبن', 'لبن', 'زبادي', 'خبز', 'بيض', 'سكر', 'أرز', 'مكرونة'] },
  transport: { emoji: '🚗', ar: 'مواصلات', keywords:['أوبر', 'كريم', 'مترو', 'باص', 'ميكروباص', 'تاكسي', 'بنزين', 'شحن كارت', 'مواصلات', 'غسيل'] },
  bills: { emoji: '💡', ar: 'فواتير', keywords: ['كهربا', 'غاز', 'مياه', 'نت', 'تليفون', 'إيجار', 'صرف صحي'] },
  health: { emoji: '💊', ar: 'صحة', keywords: ['دكتور', 'صيدلية', 'دوا', 'علاج', 'تحليل', 'مستشفى', 'أسنان'] },
  shopping: { emoji: '👕', ar: 'تسوق', keywords: ['ملابس', 'أحذية', 'إلكترونيات', 'موبايل', 'ساعات', 'شنطة'] },
  entertainment: { emoji: '🎮', ar: 'ترفيه', keywords: ['سنيما', 'كافيه', 'جيم', 'نادي', 'رحلة', 'اجازة'] },
  education: { emoji: '📚', ar: 'تعليم', keywords: ['كورس', 'كتاب', 'يوني', 'مدرسة', 'شهادة'] },
  installments: { emoji: '💳', ar: 'أقساط', keywords: ['قسط', 'تقسيط', 'كريديت', 'فيزا', 'ماستر'] },
  debt: { emoji: '🤝', ar: 'ديون', keywords: ['سلفة', 'دين', 'جمعية', 'رد دين'] },
  transfer: { emoji: '🔄', ar: 'تحويل', keywords: ['تحويل', 'فوري', 'إنستاباي', 'فودافون كاش', 'سحب'] },
  income: { emoji: '💰', ar: 'دخل', keywords: ['مرتب', 'بونص', 'أتعاب', 'فريلانسر', 'حوالة', 'كاش باك'] },
  other: { emoji: '📌', ar: 'أخرى', keywords: [] },
};

export const EG_WALLETS: Record<string, { ar: string; emoji: string; type: string }> = {
  cash: { ar: 'كاش', emoji: '💵', type: 'cash' },
  fawry: { ar: 'فوري', emoji: '🟠', type: 'digital' },
  cib: { ar: 'CIB', emoji: '🏦', type: 'bank' },
  cairo_bank: { ar: 'البنك الأهلي', emoji: '🏛️', type: 'bank' },
  vodafone_cash: { ar: 'فودافون كاش', emoji: '📱', type: 'digital' },
  instapay: { ar: 'إنستاباي', emoji: '📲', type: 'digital' },
  credit: { ar: 'فيزا', emoji: '💳', type: 'credit' },
};