import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { load, save } from './storage';

/** Dashboard strings in Arabic (neutral, formal), English and Turkish. */
const ar = {
  title: 'لوحة الإدارة',
  nav: { overview: 'الرئيسية', check: 'التدقيق', users: 'الحسابات', reports: 'التقارير', messages: 'الرسائل', settings: 'الإعدادات' },
  newUser: 'إضافة مستخدم', newUserAccount: 'بيانات الحساب', newUserLanguageHint: 'لغة الواجهة ورسائل البريد الإلكتروني لهذا الحساب.', newUserInvite: 'يختارها صاحب الحساب', newUserInviteText: 'يصله بريد إلكتروني فيه رابط لاختيار كلمة المرور بنفسه، صالح 72 ساعة. لا يعرفها أحد غيره.', newUserSet: 'أحدّدها أنا', newUserSetText: 'تكتب كلمة المرور هنا وترسلها إليه بنفسك، ويمكنه تغييرها لاحقاً.', newUserCreateInvite: 'إنشاء الحساب وإرسال الدعوة', newUserDone: 'أُنشئ الحساب', newUserDoneInvite: 'أُرسلت دعوة لاختيار كلمة المرور إلى', newUserDonePassword: 'الحساب جاهز للدخول بكلمة المرور التي حدّدتها:', newUserBackToList: 'العودة إلى الحسابات', newUserAnother: 'إضافة حساب آخر', back: 'رجوع', show: 'إظهار', hide: 'إخفاء', impersonate: 'الدخول بحسابه', impersonateText: 'يُفتح التطبيق بحساب هذا المستخدم في نافذة جديدة لمدة 8 ساعات، ويظهر ذلك في أجهزته باسم «Administration».', newUserName: 'الاسم', newUserEmail: 'البريد الإلكتروني', newUserPassword: 'كلمة المرور', newUserPasswordHint: '10 أحرف على الأقل.', newUserGenerate: 'كلمة مرور جديدة', newUserRole: 'الصلاحية', roleUser: 'مستخدم', newUserLanguage: 'اللغة', newUserNotify: 'إعلامه بالبريد الإلكتروني بإنشاء الحساب (دون كلمة المرور)', newUserCreate: 'إنشاء الحساب', newUserTaken: 'هذا البريد الإلكتروني مسجّل مسبقاً.', newUserBadEmail: 'البريد الإلكتروني غير صحيح.', copy: 'نسخ', copied: 'نُسخت',
  contactTitle: 'بيانات التواصل', contactHint: 'تظهر للمستخدمين في صفحة «التواصل والدعم» داخل التطبيق.', contactEmail: 'البريد الإلكتروني للتواصل', contactWhatsapp: 'رقم واتساب', contactWhatsappHint: 'أرقام فقط مع رمز الدولة، دون + (مثلاً 963934618750)',
  lhTitle: 'الترويسة الافتراضية للتقارير', lhHint: 'تظهر في تقارير كل المستخدمين الذين لم يغيّروها، ويمكن لكل مستخدم تعديل ترويسته من حسابه.', lhCustom: 'مخصّصة', lhBuiltIn: 'جامعة حلب (المدمجة)', lhChangeLogo: 'تغيير الشعار', lhNoLogo: 'بلا شعار', lhName: 'اسم الجهة', lhName2: 'السطر الثاني (مثلاً الاسم بالعربية)', lhUnit: 'الكلية / القسم', lhReset: 'العودة إلى ترويسة جامعة حلب',
  accountsTitle: 'الحسابات الجديدة', approvalSwitch: 'تفعيل الحسابات الجديدة بموافقة الإدارة فقط', approvalOn: 'كل حساب جديد ينتظر الموافقة أو الرفض من قائمة المستخدمين، ويصل صاحبه بريد إلكتروني تلقائي بالنتيجة.', approvalOff: 'يُفعَّل كل حساب جديد مباشرة بعد تأكيد البريد الإلكتروني.', pending: 'بانتظار الموافقة', approve: 'موافقة', reject: 'رفض', rejected: 'مرفوض', pendingUsers: 'بانتظار الموافقة',
  reportTitle: 'خيارات التقرير', qrDefault: 'إظهار رمز التحقق (QR) في التقارير', qrHint: 'يُمكّن رمز QR مَن يستلم التقرير من التحقق من صحته عبر هاتفه.', qrAllowUser: 'السماح لكل مستخدم بإظهار الرمز أو إخفائه', qrAllowUserHint: 'عند الإيقاف يلتزم الجميع بهذا الخيار.',
  deletedBy: 'حذفه صاحبه', restoreAccount: 'استعادة الحساب', useValues: 'استخدام هذه القيم', deletedUsers: 'حسابات محذوفة', history: 'سجل التعديلات', histSet: 'تعديل', histReset: 'العودة إلى قيم المواصفة', by: 'بواسطة', locked: 'التعديل للمستخدمين مقفل', open_: 'التعديل للمستخدمين مسموح',
  settings: 'الإعدادات', scoringTitle: 'طريقة حساب درجة الجودة',
  scoringHint: 'هذا هو الإعداد الافتراضي لكل المستخدمين على الويب والتطبيق، ويُطبَّق فوراً دون تحديث التطبيق. الدرجة مؤشّر مقترح يظهر للمراجع فقط، ولا يُطبع في التقرير ولا في صفحة التحقق.',
  weights: 'أوزان الخطورة', perLabel: 'تُحسب النقاط لكل', per100: '100 كلمة', per1000: '1000 كلمة', passScore: 'أدنى درجة للنجاح',
  formula: 'الدرجة = 100 − (مجموع الأوزان × {per} ÷ عدد الكلمات)', allowUser: 'السماح لكل مستخدم بتعديل الإعداد لحسابه',
  allowUserHint: 'عند الإيقاف يلتزم الجميع بهذا الإعداد.', save: 'حفظ', resetSpec: 'العودة إلى قيم المواصفة',
  example: 'مثال: نص من 2000 كلمة فيه 10 أخطاء بسيطة وخطآن كبيران وخطأ حرج ← الدرجة {score}',
  signIn: 'تسجيل الدخول', signOut: 'تسجيل الخروج', email: 'البريد الإلكتروني', password: 'كلمة المرور',
  adminOnly: 'هذه اللوحة مخصّصة لمديري المنصّة فقط.',
  overview: 'نظرة عامة', users: 'المستخدمون', reports: 'التقارير', messages: 'الرسائل',
  usersCount: 'المستخدمون', verified: 'حسابات مؤكَّدة', reportsCount: 'التقارير', reports30: 'تقارير آخر 30 يوماً',
  devices: 'أجهزة مسجّلة الدخول', openMessages: 'رسائل مفتوحة',
  checkTime: 'مدة التدقيق', avgCheck: 'متوسط مدة التدقيق', perPageTime: 'لكل صفحة', fastest: 'الأسرع', slowest: 'الأبطأ', serverTime: 'مدة المستويين 3 و4', byDevice: 'حسب نوع الجهاز', secs: '{n} ث', minSecs: '{m} د {s} ث', devAndroid: 'أندرويد', devIos: 'آيفون', devWeb: 'المتصفح',
  checkFiles: 'تدقيق ملف', checkUnavailable: 'تعذّر فتح التدقيق الآن. يُرجى المحاولة لاحقاً.',
  precisionTitle: 'دقة التدقيق من الاستعمال', precisionHint: 'من التقارير الصادرة على المنصة: كم من الأخطاء المكتشفة أكّدها المدققون، وكم عُلِّم «ليس خطأ». النوع الأحمر يحتاج إلى تحسين.', precisionCorrect: 'صحيحة', precisionConfirmed: 'أخطاء مؤكَّدة', notError: 'ليس خطأ', errorsFoundLabel: 'عدد الأخطاء', precisionRate: '{p}% ليست أخطاء',
  cat: {"spelling": "الإملاء", "agreement": "التوافق بين الفاعل والفعل", "tense": "الأزمنة", "articles": "أدوات التعريف والتنكير", "prepositions": "حروف الجر", "number": "المفرد والجمع", "punctuation": "علامات الترقيم", "capitalization": "الحروف الكبيرة", "pronouns": "الضمائر", "missing-repeated": "الكلمات المكررة أو الناقصة", "spacing": "المسافات والتنسيق البسيط", "consistency": "الاتساق", "word-choice": "اختيار الكلمة", "style": "الأسلوب", "structure": "البنية"} as Record<string, string>,
  filesChecked: 'الملفات المفحوصة',
  kinds: ['خفيف (Light)', 'متوسط (Medium)', 'ثقيل (Heavy)'],
  pages: 'الصفحات', words: 'الكلمات', errors: 'الأخطاء', avgScore: 'متوسط درجة الجودة', passRate: 'نسبة النجاح',
  byMonth: 'حسب الشهر', byLevel: 'الأخطاء حسب نوع التدقيق', bySeverity: 'الأخطاء حسب الخطورة',
  month: 'الشهر', level: 'المستوى',
  severity: { critical: 'حرج', major: 'كبير', minor: 'بسيط', neutral: 'محايد' } as Record<string, string>,
  viewCards: 'بطاقات', viewTable: 'جدول', colFile: 'الملف', colDate: 'التاريخ', colStatus: 'الحالة', colActions: 'الإجراءات', colName: 'الاسم', colEmail: 'البريد الإلكتروني', reference: 'الرقم المرجعي', active: 'فعّال',
  search: 'بحث…', searchReports: 'بحث بالرقم المرجعي أو الملف أو المدقِّق أو البريد…',
  admin: 'مدير', disabled: 'موقوف', disable: 'إيقاف', enable: 'تفعيل', makeAdmin: 'تعيين مديراً', removeAdmin: 'إلغاء صلاحية المدير',
  joined: 'تاريخ التسجيل', notVerified: 'غير مؤكَّد',
  reviewer: 'المدقِّق', owner: 'الحساب', score: 'الدرجة', passed: 'ناجح', failed: 'غير ناجح',
  withdrawn: 'ملغى', withdraw: 'إلغاء صلاحية التقرير', restore: 'إعادة الصلاحية', verify: 'صفحة التحقق',
  withdrawConfirm: 'لا يُحذف التقرير، لكن صفحة التحقق (رمز QR) ستُظهر أنه ملغى. هل يُتابَع؟',
  open: 'مفتوحة', answered: 'تمّ الرد', closed: 'مغلقة', all: 'الكل',
  reply: 'الرد بالبريد', markAnswered: 'تمّ الرد', close: 'إغلاق', reopen: 'إعادة فتح',
  note: 'ملاحظة داخلية', saveNote: 'حفظ الملاحظة', saved: 'تمّ الحفظ',
  reviewerCode: 'رمز المدقق', saveCode: 'حفظ الرمز', codeTaken: 'هذا الرمز مستخدم لمدقق آخر', badCode: 'حرف إنكليزي أولاً، ثم حروف أو أرقام، حتى 6',
  empty: 'لا توجد عناصر.', more: 'المزيد', cancel: 'إلغاء', confirm: 'تأكيد', refresh: 'تحديث',
  dark: 'الوضع الداكن', language: 'اللغة',
  err: {
    wrong_email_or_password: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    email_not_verified: 'يلزم تأكيد البريد الإلكتروني أولاً.',
    account_disabled: 'هذا الحساب موقوف.',
    offline: 'تعذّر الوصول إلى الخادم. يُرجى المحاولة لاحقاً.',
    too_many_requests: 'محاولات كثيرة. يُرجى الانتظار قليلاً.',
    other: 'حدث خطأ غير متوقَّع.',
  } as Record<string, string>,
};
type Strings = typeof ar;

const en: Strings = {
  title: 'Admin dashboard',
  nav: { overview: 'Home', check: 'Check', users: 'Users', reports: 'Reports', messages: 'Messages', settings: 'Settings' },
  newUser: 'Add user', newUserAccount: 'Account details', newUserLanguageHint: 'Interface and email language for this account.', newUserInvite: 'They choose it', newUserInviteText: 'They get an email with a link to choose their own password, valid for 72 hours. Nobody else knows it.', newUserSet: 'I set it', newUserSetText: 'You type the password here and send it to them yourself; they can change it later.', newUserCreateInvite: 'Create account and send invitation', newUserDone: 'Account created', newUserDoneInvite: 'An invitation to choose a password was sent to', newUserDonePassword: 'The account is ready to sign in with the password you set:', newUserBackToList: 'Back to users', newUserAnother: 'Add another', back: 'Back', show: 'Show', hide: 'Hide', impersonate: 'Sign in as this user', impersonateText: 'Opens the app as this user in a new window for 8 hours; it shows in their devices as “Administration”.', newUserName: 'Name', newUserEmail: 'Email', newUserPassword: 'Password', newUserPasswordHint: 'At least 10 characters.', newUserGenerate: 'New password', newUserRole: 'Role', roleUser: 'User', newUserLanguage: 'Language', newUserNotify: 'Email them that the account was created (without the password)', newUserCreate: 'Create account', newUserTaken: 'This email is already registered.', newUserBadEmail: 'This email is not valid.', copy: 'Copy', copied: 'Copied',
  contactTitle: 'Contact details', contactHint: 'Shown to users in the app’s support screen.', contactEmail: 'Contact email', contactWhatsapp: 'WhatsApp number', contactWhatsappHint: 'Digits only with the country code, no + (e.g. 963934618750)',
  lhTitle: 'Default report letterhead', lhHint: 'Shown on the reports of every user who has not changed it; each user can edit their own letterhead in their account.', lhCustom: 'Custom', lhBuiltIn: 'University of Aleppo (built in)', lhChangeLogo: 'Change logo', lhNoLogo: 'No logo', lhName: 'Institution name', lhName2: 'Second line (e.g. name in Arabic)', lhUnit: 'Faculty / department', lhReset: 'Back to the University of Aleppo letterhead',
  accountsTitle: 'New accounts', approvalSwitch: 'New accounts need the administration’s approval', approvalOn: 'Each new account waits in the users list to be approved or rejected; its owner gets an automatic email with the result.', approvalOff: 'Each new account is active as soon as its email is confirmed.', pending: 'Waiting for approval', approve: 'Approve', reject: 'Reject', rejected: 'Rejected', pendingUsers: 'Waiting for approval',
  reportTitle: 'Report options', qrDefault: 'Show the verification QR code on reports', qrHint: 'The QR code lets anyone who receives a report check that it is genuine with a phone.', qrAllowUser: 'Let each user show or hide the code', qrAllowUserHint: 'When off, everyone uses this option.',
  deletedBy: 'Deleted by its owner', restoreAccount: 'Restore account', useValues: 'Use these values', deletedUsers: 'Deleted accounts', history: 'Change history', histSet: 'Changed', histReset: 'Back to the specification', by: 'by', locked: 'Users may not change it', open_: 'Users may change it',
  settings: 'Settings', scoringTitle: 'How the quality score is computed',
  scoringHint: 'This is the default for every user on the web and in the apps, applied at once without an app update. The score is a suggested indicator for the reviewer only; it is not printed on the report or shown on the verification page.',
  weights: 'Severity weights', perLabel: 'Points are counted per', per100: '100 words', per1000: '1,000 words', passScore: 'Lowest passing score',
  formula: 'Score = 100 − (sum of weights × {per} ÷ words)', allowUser: 'Let each user change the setting for their own account',
  allowUserHint: 'When off, everyone uses this setting.', save: 'Save', resetSpec: 'Back to the specification values',
  example: 'Example: 2,000 words with 10 minor, 2 major and 1 critical error → score {score}',
  signIn: 'Sign in', signOut: 'Sign out', email: 'Email', password: 'Password',
  adminOnly: 'This dashboard is for platform administrators only.',
  overview: 'Overview', users: 'Users', reports: 'Reports', messages: 'Messages',
  usersCount: 'Users', verified: 'Verified accounts', reportsCount: 'Reports', reports30: 'Reports, last 30 days',
  devices: 'Signed-in devices', openMessages: 'Open messages',
  checkTime: 'Checking time', avgCheck: 'Average checking time', perPageTime: 'per page', fastest: 'Fastest', slowest: 'Slowest', serverTime: 'Levels 3 and 4 time', byDevice: 'By device', secs: '{n} s', minSecs: '{m} min {s} s', devAndroid: 'Android', devIos: 'iPhone', devWeb: 'Browser',
  checkFiles: 'Check a file', checkUnavailable: 'Checking could not be opened now. Please try again later.',
  precisionTitle: 'Checking accuracy in use', precisionHint: 'From reports issued on the platform: how many findings reviewers kept and how many they marked “not an error”. Red types need improving.', precisionCorrect: 'correct', precisionConfirmed: 'Confirmed errors', notError: 'Not an error', errorsFoundLabel: 'Errors found', precisionRate: '{p}% not errors',
  cat: {"spelling": "Spelling", "agreement": "Subject–verb agreement", "tense": "Verb tense", "articles": "Articles", "prepositions": "Prepositions", "number": "Singular / plural", "punctuation": "Punctuation", "capitalization": "Capitalization", "pronouns": "Pronouns", "missing-repeated": "Repeated or missing words", "spacing": "Spacing and simple formatting", "consistency": "Consistency", "word-choice": "Word choice", "style": "Style", "structure": "Structure"} as Record<string, string>,
  filesChecked: 'Files checked',
  kinds: ['Light', 'Medium', 'Heavy'],
  pages: 'Pages', words: 'Words', errors: 'Errors', avgScore: 'Average quality score', passRate: 'Pass rate',
  byMonth: 'By month', byLevel: 'Errors by kind of check', bySeverity: 'Errors by severity',
  month: 'Month', level: 'Level',
  severity: { critical: 'Critical', major: 'Major', minor: 'Minor', neutral: 'Neutral' },
  viewCards: 'Cards', viewTable: 'Table', colFile: 'File', colDate: 'Date', colStatus: 'Status', colActions: 'Actions', colName: 'Name', colEmail: 'Email', reference: 'Reference', active: 'Active',
  search: 'Search…', searchReports: 'Search by reference, file, reviewer or email…',
  admin: 'Admin', disabled: 'Disabled', disable: 'Disable', enable: 'Enable', makeAdmin: 'Make admin', removeAdmin: 'Remove admin',
  joined: 'Joined', notVerified: 'Not verified',
  reviewer: 'Reviewer', owner: 'Account', score: 'Score', passed: 'Pass', failed: 'Fail',
  withdrawn: 'Cancelled', withdraw: 'Cancel report', restore: 'Make valid again', verify: 'Verification page',
  withdrawConfirm: 'The report is not deleted, but its verification page (QR code) will show it as cancelled. Continue?',
  open: 'Open', answered: 'Answered', closed: 'Closed', all: 'All',
  reply: 'Reply by email', markAnswered: 'Answered', close: 'Close', reopen: 'Reopen',
  note: 'Internal note', saveNote: 'Save note', saved: 'Saved',
  reviewerCode: 'Reviewer code', saveCode: 'Save code', codeTaken: 'This code is used by another reviewer', badCode: 'A Latin letter first, then letters or digits, up to 6',
  empty: 'Nothing here.', more: 'More', cancel: 'Cancel', confirm: 'Confirm', refresh: 'Refresh',
  dark: 'Dark mode', language: 'Language',
  err: {
    wrong_email_or_password: 'Wrong email or password.',
    email_not_verified: 'Please confirm your email first.',
    account_disabled: 'This account is disabled.',
    offline: 'The server could not be reached. Please try again later.',
    too_many_requests: 'Too many attempts. Please wait a moment.',
    other: 'Something went wrong.',
  },
};

const tr: Strings = {
  title: 'Yönetim paneli',
  nav: { overview: 'Ana sayfa', check: 'Denetim', users: 'Hesaplar', reports: 'Raporlar', messages: 'Mesajlar', settings: 'Ayarlar' },
  newUser: 'Kullanıcı ekle', newUserAccount: 'Hesap bilgileri', newUserLanguageHint: 'Bu hesabın arayüz ve e-posta dili.', newUserInvite: 'Kendisi belirlesin', newUserInviteText: 'Şifresini kendisinin belirlemesi için 72 saat geçerli bir bağlantı içeren e-posta alır. Başka kimse bilmez.', newUserSet: 'Ben belirleyeyim', newUserSetText: 'Şifreyi buraya yazar ve kişiye kendiniz iletirsiniz; daha sonra değiştirebilir.', newUserCreateInvite: 'Hesabı oluştur ve davet gönder', newUserDone: 'Hesap oluşturuldu', newUserDoneInvite: 'Şifre belirleme daveti gönderildi:', newUserDonePassword: 'Hesap, belirlediğiniz şifreyle girişe hazır:', newUserBackToList: 'Hesaplara dön', newUserAnother: 'Başka hesap ekle', back: 'Geri', show: 'Göster', hide: 'Gizle', impersonate: 'Bu kullanıcı olarak gir', impersonateText: 'Uygulamayı bu kullanıcının hesabıyla yeni bir pencerede 8 saatliğine açar; cihazlarında “Administration” olarak görünür.', newUserName: 'Ad', newUserEmail: 'E-posta', newUserPassword: 'Şifre', newUserPasswordHint: 'En az 10 karakter.', newUserGenerate: 'Yeni şifre', newUserRole: 'Yetki', roleUser: 'Kullanıcı', newUserLanguage: 'Dil', newUserNotify: 'Hesabın oluşturulduğunu e-postayla bildir (şifre olmadan)', newUserCreate: 'Hesap oluştur', newUserTaken: 'Bu e-posta zaten kayıtlı.', newUserBadEmail: 'E-posta geçerli değil.', copy: 'Kopyala', copied: 'Kopyalandı',
  contactTitle: 'İletişim bilgileri', contactHint: 'Uygulamanın destek ekranında kullanıcılara gösterilir.', contactEmail: 'İletişim e-postası', contactWhatsapp: 'WhatsApp numarası', contactWhatsappHint: 'Ülke koduyla yalnızca rakamlar, + olmadan (ör. 963934618750)',
  lhTitle: 'Varsayılan rapor antetli başlığı', lhHint: 'Değiştirmemiş tüm kullanıcıların raporlarında görünür; her kullanıcı kendi başlığını hesabından düzenleyebilir.', lhCustom: 'Özel', lhBuiltIn: 'Halep Üniversitesi (yerleşik)', lhChangeLogo: 'Logoyu değiştir', lhNoLogo: 'Logo yok', lhName: 'Kurum adı', lhName2: 'İkinci satır (ör. Arapça ad)', lhUnit: 'Fakülte / bölüm', lhReset: 'Halep Üniversitesi başlığına dön',
  accountsTitle: 'Yeni hesaplar', approvalSwitch: 'Yeni hesaplar yönetim onayı gerektirsin', approvalOn: 'Her yeni hesap kullanıcı listesinde onay veya ret bekler; sonuç sahibine otomatik e-postayla bildirilir.', approvalOff: 'Her yeni hesap, e-posta doğrulanınca hemen etkinleşir.', pending: 'Onay bekliyor', approve: 'Onayla', reject: 'Reddet', rejected: 'Reddedildi', pendingUsers: 'Onay bekleyen',
  reportTitle: 'Rapor seçenekleri', qrDefault: 'Raporlarda doğrulama QR kodunu göster', qrHint: 'QR kodu, raporu alan herkesin raporun gerçek olduğunu telefonla doğrulamasını sağlar.', qrAllowUser: 'Her kullanıcı kodu gösterip gizleyebilsin', qrAllowUserHint: 'Kapalıyken herkes bu seçeneği kullanır.',
  deletedBy: 'Sahibi tarafından silindi', restoreAccount: 'Hesabı geri yükle', useValues: 'Bu değerleri kullan', deletedUsers: 'Silinmiş hesaplar', history: 'Değişiklik geçmişi', histSet: 'Değiştirildi', histReset: 'Şartnameye dönüldü', by: 'yapan', locked: 'Kullanıcılar değiştiremez', open_: 'Kullanıcılar değiştirebilir',
  settings: 'Ayarlar', scoringTitle: 'Kalite puanının hesaplanması',
  scoringHint: 'Bu, web ve uygulamalardaki tüm kullanıcılar için varsayılandır ve uygulama güncellemesi olmadan hemen uygulanır. Puan yalnızca denetçi için önerilen bir göstergedir; rapora ve doğrulama sayfasına yazılmaz.',
  weights: 'Önem ağırlıkları', perLabel: 'Puanlar şu kadar sözcük başına', per100: '100 sözcük', per1000: '1.000 sözcük', passScore: 'En düşük geçme puanı',
  formula: 'Puan = 100 − (ağırlık toplamı × {per} ÷ sözcük sayısı)', allowUser: 'Her kullanıcı kendi hesabı için değiştirebilsin',
  allowUserHint: 'Kapalıyken herkes bu ayarı kullanır.', save: 'Kaydet', resetSpec: 'Şartname değerlerine dön',
  example: 'Örnek: 10 küçük, 2 büyük ve 1 kritik hata içeren 2.000 sözcük → puan {score}',
  signIn: 'Giriş yap', signOut: 'Çıkış yap', email: 'E-posta', password: 'Şifre',
  adminOnly: 'Bu panel yalnızca platform yöneticileri içindir.',
  overview: 'Genel bakış', users: 'Kullanıcılar', reports: 'Raporlar', messages: 'Mesajlar',
  usersCount: 'Kullanıcılar', verified: 'Doğrulanmış hesaplar', reportsCount: 'Raporlar', reports30: 'Son 30 günün raporları',
  devices: 'Oturum açık cihazlar', openMessages: 'Açık mesajlar',
  checkTime: 'Denetim süresi', avgCheck: 'Ortalama denetim süresi', perPageTime: 'sayfa başına', fastest: 'En hızlı', slowest: 'En yavaş', serverTime: 'Düzey 3 ve 4 süresi', byDevice: 'Cihaza göre', secs: '{n} sn', minSecs: '{m} dk {s} sn', devAndroid: 'Android', devIos: 'iPhone', devWeb: 'Tarayıcı',
  checkFiles: 'Dosya denetle', checkUnavailable: 'Denetim şu anda açılamadı. Lütfen daha sonra tekrar deneyin.',
  precisionTitle: 'Kullanımda denetim doğruluğu', precisionHint: 'Platformda yayımlanan raporlardan: denetçilerin onayladığı ve “hata değil” olarak işaretlediği bulgular. Kırmızı türler iyileştirilmelidir.', precisionCorrect: 'doğru', precisionConfirmed: 'Onaylanan hatalar', notError: 'Hata değil', errorsFoundLabel: 'Bulunan hatalar', precisionRate: '%{p} hata değil',
  cat: {"spelling": "Yazım", "agreement": "Özne–yüklem uyumu", "tense": "Fiil zamanı", "articles": "Tanımlıklar (a / an / the)", "prepositions": "Edatlar", "number": "Tekil / çoğul", "punctuation": "Noktalama", "capitalization": "Büyük harf", "pronouns": "Zamirler", "missing-repeated": "Tekrarlanan veya eksik sözcükler", "spacing": "Boşluklar ve basit biçim", "consistency": "Tutarlılık", "word-choice": "Sözcük seçimi", "style": "Üslup", "structure": "Yapı"} as Record<string, string>,
  filesChecked: 'Denetlenen dosyalar',
  kinds: ['Hafif (Light)', 'Orta (Medium)', 'Ağır (Heavy)'],
  pages: 'Sayfa', words: 'Kelime', errors: 'Hata', avgScore: 'Ortalama kalite puanı', passRate: 'Başarı oranı',
  byMonth: 'Aylara göre', byLevel: 'Denetim türüne göre hatalar', bySeverity: 'Önem derecesine göre hatalar',
  month: 'Ay', level: 'Seviye',
  severity: { critical: 'Kritik', major: 'Büyük', minor: 'Küçük', neutral: 'Nötr' },
  viewCards: 'Kartlar', viewTable: 'Tablo', colFile: 'Dosya', colDate: 'Tarih', colStatus: 'Durum', colActions: 'İşlemler', colName: 'Ad', colEmail: 'E-posta', reference: 'Referans', active: 'Etkin',
  search: 'Ara…', searchReports: 'Referans, dosya, denetçi veya e-posta ile ara…',
  admin: 'Yönetici', disabled: 'Devre dışı', disable: 'Devre dışı bırak', enable: 'Etkinleştir', makeAdmin: 'Yönetici yap', removeAdmin: 'Yöneticiliği kaldır',
  joined: 'Kayıt', notVerified: 'Doğrulanmadı',
  reviewer: 'Denetçi', owner: 'Hesap', score: 'Puan', passed: 'Başarılı', failed: 'Başarısız',
  withdrawn: 'İptal edildi', withdraw: 'Raporu iptal et', restore: 'Yeniden geçerli yap', verify: 'Doğrulama sayfası',
  withdrawConfirm: 'Rapor silinmez, ancak doğrulama sayfası (QR kodu) onu iptal edilmiş olarak gösterir. Devam edilsin mi?',
  open: 'Açık', answered: 'Yanıtlandı', closed: 'Kapalı', all: 'Tümü',
  reply: 'E-postayla yanıtla', markAnswered: 'Yanıtlandı', close: 'Kapat', reopen: 'Yeniden aç',
  note: 'İç not', saveNote: 'Notu kaydet', saved: 'Kaydedildi',
  reviewerCode: 'Denetçi kodu', saveCode: 'Kodu kaydet', codeTaken: 'Bu kod başka bir denetçide kullanılıyor', badCode: 'Önce bir Latin harfi, sonra harf veya rakam, en fazla 6',
  empty: 'Burada bir şey yok.', more: 'Daha fazla', cancel: 'İptal', confirm: 'Onayla', refresh: 'Yenile',
  dark: 'Koyu mod', language: 'Dil',
  err: {
    wrong_email_or_password: 'E-posta veya şifre hatalı.',
    email_not_verified: 'Lütfen önce e-postanızı doğrulayın.',
    account_disabled: 'Bu hesap devre dışı.',
    offline: 'Sunucuya ulaşılamadı. Lütfen daha sonra tekrar deneyin.',
    too_many_requests: 'Çok fazla deneme. Lütfen biraz bekleyin.',
    other: 'Bir şeyler ters gitti.',
  },
};

export type Lang = 'ar' | 'en' | 'tr';
export const LANGS: Record<Lang, { name: string; s: Strings }> = {
  ar: { name: 'العربية', s: ar }, en: { name: 'English', s: en }, tr: { name: 'Türkçe', s: tr },
};

interface I18n { lang: Lang; setLang: (l: Lang) => void; s: Strings; dir: 'ltr' | 'rtl'; num: (n: number) => string; date: (d: string) => string }
const Ctx = createContext<I18n | null>(null);

function initial(): Lang {
  const saved = load<Lang | null>('lang', null);
  if (saved && saved in LANGS) return saved;
  const nav = (navigator.language || 'ar').slice(0, 2);
  return nav === 'en' ? 'en' : nav === 'tr' ? 'tr' : 'ar';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);
  const value = useMemo<I18n>(() => ({
    lang,
    setLang: (l) => { setLangState(l); save('lang', l); },
    s: LANGS[lang].s,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    // Western digits everywhere: easier to compare with the app and the reports
    num: (n) => n.toLocaleString('en-US'),
    date: (d) => new Date(d).toLocaleDateString('en-GB'),
  }), [lang]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = value.dir;
  }, [lang, value.dir]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error('I18nProvider missing');
  return v;
}
