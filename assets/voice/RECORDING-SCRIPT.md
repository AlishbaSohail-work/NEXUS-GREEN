# NEXUS voice recording script

Record each line below as one MP3 file and put it in the folder shown. Then add the file name (without .mp3) to `clips.json`.
Example: the Urdu Home line → `assets/voice/ur/home.mp3`, and `clips.json` becomes `{"en":[],"ur":["home"],"pa":[]}`.

**Tips for the voice artist:** warm, slow and clear, like talking to an elder in the village. Quiet room, phone close to the mouth, no music.
**File format:** MP3, mono, 64–96 kbps, 0.3 s silence at the start and end.
**Urdu clips** are also used for Roman Urdu. **Punjabi** must be spoken in Pakistani Punjabi, reading the Shahmukhi text.
Lines that are not recorded are spoken by the cloud voice (Azure Urdu) or the phone's voice. The advice line with live NASA numbers always uses the cloud or phone voice, because its numbers change.

Total: 34 lines per language.

## home.mp3 — NEXUS Home
- **Urdu** (`assets/voice/ur/home.mp3`): نیکسس میں خوش آمدید۔ کھیتی باڑی میں مدد کے لیے گرین کا کارڈ دبائیں۔ وامو پک اینڈ ڈراپ جلد آ رہا ہے۔ اوپر تلاش کے خانے میں کچھ بھی ڈھونڈ سکتے ہیں، یا مائیک دبا کر بولیں۔
- **Punjabi** (`assets/voice/pa/home.mp3`): نیکسس وچ جی آیاں نوں۔ کھیتی وچ مدد لئی گرین والا کارڈ دباؤ۔ وامو پک اینڈ ڈراپ چھیتی آ رہیا اے۔ اتے لبھو والے خانے وچ کجھ وی لبھ سکدے او، یا مائیک دبا کے بولو۔
- **English** (`assets/voice/en/home.mp3`, optional): Welcome to NEXUS. For help with farming, tap the GREEN card. VAMO pick and drop is coming soon. You can also search for anything at the top, or tap the mic and speak.

## menu.mp3 — Menu (first time it opens)
- **Urdu** (`assets/voice/ur/menu.mp3`): یہ مینو ہے۔ یہاں زبان بدل سکتے ہیں، اور آواز اور آواز رہنما آن یا آف کر سکتے ہیں۔
- **Punjabi** (`assets/voice/pa/menu.mp3`): ایہہ مینیو اے۔ ایتھے بولی بدل سکدے او، تے آواز تے آواز رہنما آن یا آف کر سکدے او۔
- **English** (`assets/voice/en/menu.mp3`, optional): This is the menu. Here you can change the language, and turn sound and the voice guide on or off.

## vamo.mp3 — VAMO "Coming soon"
- **Urdu** (`assets/voice/ur/vamo.mp3`): وامو پک اینڈ ڈراپ جلد آ رہا ہے۔ فی الحال آپ گرین استعمال کر سکتے ہیں۔
- **Punjabi** (`assets/voice/pa/vamo.mp3`): وامو پک اینڈ ڈراپ چھیتی آ رہیا اے۔ حالی تسی گرین ورت سکدے او۔
- **English** (`assets/voice/en/vamo.mp3`, optional): VAMO pick and drop is coming soon. For now, you can use GREEN.

## crop.mp3 — GREEN: what is in your field
- **Urdu** (`assets/voice/ur/crop.mp3`): آپ کے کھیت میں اس وقت کون سی فصل لگی ہے؟ تصویر پر ٹچ کریں، پھر اگلا قدم دبائیں۔ فصل نہ ملے تو تلاش کے خانے میں بول دیں۔
- **Punjabi** (`assets/voice/pa/crop.mp3`): تہاڈے کھیت وچ ہن کیہڑی فصل لگی اے؟ تصویر تے ٹچ کرو، فیر اگلا قدم دباؤ۔ فصل نہ لبھے تے لبھو والے خانے وچ بول دیو۔
- **English** (`assets/voice/en/crop.mp3`, optional): Which crop is growing in your field right now? Touch its picture, then tap Next Step. If you cannot find it, say it in the search box.

## welcome.mp3 — Sign-up
- **Urdu** (`assets/voice/ur/welcome.mp3`): السلام علیکم! میں آپ کی گرین مددگار ہوں۔ آگے بڑھنے کے لیے بول کر یا لکھ کر سائن اپ کریں۔ بولنا سب سے آسان ہے۔
- **Punjabi** (`assets/voice/pa/welcome.mp3`): سلام! میں تہاڈی گرین رہنما آں۔ اگے ودھن لئی بول کے یا لکھ کے سائن اپ کرو۔ بولنا سب توں سوکھا اے۔
- **English** (`assets/voice/en/welcome.mp3`, optional): Hello! I am your GREEN guide. To continue, sign up by speaking or typing. Speaking is the easiest.

## form.mp3 — Sign-up form
- **Urdu** (`assets/voice/ur/form.mp3`): اپنا نام، گاؤں، زمین اور موبائل نمبر بتائیں۔ ہر خانے کے ساتھ مائیک دبا کر بول سکتے ہیں۔ جب سب ٹھیک ہو جائے تو تصدیق دبائیں۔
- **Punjabi** (`assets/voice/pa/form.mp3`): اپنا ناں، پنڈ، زمین تے موبائل نمبر دسو۔ ہر خانے نال مائیک دبا کے بول سکدے او۔ جدوں سب ٹھیک ہو جاوے تے پکا کرو دباؤ۔
- **English** (`assets/voice/en/form.mp3`, optional): Tell me your name, village, land size and mobile number. Tap the mic next to any box to speak. When everything is right, tap Confirm.

## login.mp3 — Login
- **Urdu** (`assets/voice/ur/login.mp3`): اپنا موبائل نمبر لکھیں۔ ہم آپ کو ایس ایم ایس پر کوڈ بھیجیں گے۔
- **Punjabi** (`assets/voice/pa/login.mp3`): اپنا موبائل نمبر لکھو۔ اسیں تہانوں ایس ایم ایس تے کوڈ گھلاں گے۔
- **English** (`assets/voice/en/login.mp3`, optional): Enter your mobile number. We will send you a code by SMS.

## otp.mp3 — SMS code
- **Urdu** (`assets/voice/ur/otp.mp3`): ہم نے آپ کے فون پر ایس ایم ایس سے کوڈ بھیجا ہے۔ وہ یہاں لکھیں۔
- **Punjabi** (`assets/voice/pa/otp.mp3`): اسیں تہاڈے فون تے ایس ایم ایس نال کوڈ گھلیا اے۔ اوہ ایتھے لکھو۔
- **English** (`assets/voice/en/otp.mp3`, optional): We sent a code to your phone by SMS. Type it here.

## det.mp3 — Crop details
- **Urdu** (`assets/voice/ur/det.mp3`): یہاں سے خرچہ، منڈی، مشین اور مزدور کی بکنگ، اور فصل اگانے کا طریقہ دیکھ سکتے ہیں۔ جو جاننا ہے اس پر ٹچ کریں۔
- **Punjabi** (`assets/voice/pa/det.mp3`): ایتھوں خرچہ، منڈی، مشین تے مزدور دی بکنگ، تے فصل اگان دا طریقہ ویکھ سکدے او۔ جو جاننا اے اوہدے تے ٹچ کرو۔
- **English** (`assets/voice/en/det.mp3`, optional): From here you can see the cost, the market, book machines and workers, and learn how to grow the crop. Touch what you want to know.

## cost.mp3 — Cost
- **Urdu** (`assets/voice/ur/cost.mp3`): یہ فی ایکڑ کا اندازہ ہے۔ کوئی بھی رقم اپنے حساب سے بدل لیں، منافع ساتھ ساتھ بدلتا جائے گا۔
- **Punjabi** (`assets/voice/pa/cost.mp3`): ایہہ فی ایکڑ دا اندازہ اے۔ کوئی وی رقم اپنے حساب نال بدل لوو، نفع نال نال بدلدا جاوے گا۔
- **English** (`assets/voice/en/cost.mp3`, optional): These are per-acre estimates. Change any amount to match your own, and the profit updates as you go.

## mandi.mp3 — Mandi
- **Urdu** (`assets/voice/ur/mandi.mp3`): یہ قریب ترین منڈیاں ہیں۔ ایک چنیں تو کرایہ نکال کر خالص منافع نظر آئے گا۔ جن قیمتوں کے ساتھ اندازہ لکھا ہے وہ پکی نہیں ہیں۔
- **Punjabi** (`assets/voice/pa/mandi.mp3`): ایہہ سب توں نیڑے دیاں منڈیاں نیں۔ اک چنو تے کرایہ کڈھ کے اصل نفع نظر آوے گا۔ جنہاں بھاواں نال اندازہ لکھیا اے اوہ پکے نئیں۔
- **English** (`assets/voice/en/mandi.mp3`, optional): These are the nearest markets. Pick one and you will see your net profit after transport. Prices marked as estimates are not confirmed rates.

## guide.mp3 — Grow guide page
- **Urdu** (`assets/voice/ur/guide.mp3`): فصل اگانے کا طریقہ۔ پلے دبائیں تو میں پڑھ کر سناؤں گی۔
- **Punjabi** (`assets/voice/pa/guide.mp3`): فصل اگان دا طریقہ۔ پلے دباؤ تے میں پڑھ کے سناواں گی۔
- **English** (`assets/voice/en/guide.mp3`, optional): How to grow this crop. Press play and I will read it out to you.

## book.mp3 — Machine / labour booking
- **Urdu** (`assets/voice/ur/book.mp3`): یہاں مشین، مزدور یا ٹرک چنیں۔ پہلے رابطہ کر کے ریٹ طے کر لیں، پھر بک کریں۔
- **Punjabi** (`assets/voice/pa/book.mp3`): ایتھے مشین، مزدور یا ٹرک چنو۔ پہلاں رابطہ کر کے ریٹ طے کرو، فیر بک کرو۔
- **English** (`assets/voice/en/book.mp3`, optional): Choose a machine, workers or a truck here. First contact them and agree the rate, then book.

## conf.mp3 — Confirm booking
- **Urdu** (`assets/voice/ur/conf.mp3`): تاریخ، وقت اور گھنٹے چن لیں، پھر بکنگ کنفرم کریں۔
- **Punjabi** (`assets/voice/pa/conf.mp3`): تریخ، ویلا تے گھنٹے چنو، فیر بکنگ پکی کرو۔
- **English** (`assets/voice/en/conf.mp3`, optional): Pick the date, time and hours, then confirm your booking.

## done.mp3 — Booking confirmed
- **Urdu** (`assets/voice/ur/done.mp3`): مبارک ہو! آپ کی بکنگ ہو گئی ہے۔ پرچی گیلری میں محفوظ کر لیں، یہ آپ کا ثبوت ہے۔
- **Punjabi** (`assets/voice/pa/done.mp3`): مبارک ہووے! تہاڈی بکنگ ہو گئی اے۔ پرچی گیلری وچ سانبھ لوو، ایہہ تہاڈا ثبوت اے۔
- **English** (`assets/voice/en/done.mp3`, optional): Congratulations! Your booking is confirmed. Save the slip to your gallery, it is your proof.

## prof.mp3 — Profile
- **Urdu** (`assets/voice/ur/prof.mp3`): یہ آپ کا پروفائل ہے۔ کچھ بدلنا ہو تو ترمیم دبائیں۔
- **Punjabi** (`assets/voice/pa/prof.mp3`): ایہہ تہاڈا پروفائل اے۔ کجھ بدلنا ہووے تے بدلو دباؤ۔
- **English** (`assets/voice/en/prof.mp3`, optional): This is your profile. Tap Edit to change anything.

## bks.mp3 — My bookings
- **Urdu** (`assets/voice/ur/bks.mp3`): یہ آپ کی بکنگز ہیں۔
- **Punjabi** (`assets/voice/pa/bks.mp3`): ایہہ تہاڈیاں بکنگاں نیں۔
- **English** (`assets/voice/en/bks.mp3`, optional): These are your bookings.

## rec_demo.mp3 — Advice with demo values
- **Urdu** (`assets/voice/ur/rec_demo.mp3`): یہ صرف نمونے کی قدریں ہیں، اصل ناسا ڈیٹا نہیں ہیں۔
- **Punjabi** (`assets/voice/pa/rec_demo.mp3`): ایہہ صرف نمونے دے انکڑے نیں، اصل ناسا ڈیٹا نئیں۔
- **English** (`assets/voice/en/rec_demo.mp3`, optional): These are demo values only, not real NASA data.

## name_wheat.mp3 — Crop name: Wheat
- **Urdu** (`assets/voice/ur/name_wheat.mp3`): گندم
- **Punjabi** (`assets/voice/pa/name_wheat.mp3`): کنک
- **English** (`assets/voice/en/name_wheat.mp3`, optional): Wheat

## name_rice.mp3 — Crop name: Rice
- **Urdu** (`assets/voice/ur/name_rice.mp3`): چاول
- **Punjabi** (`assets/voice/pa/name_rice.mp3`): چول
- **English** (`assets/voice/en/name_rice.mp3`, optional): Rice

## name_bajra.mp3 — Crop name: Millet (Bajra)
- **Urdu** (`assets/voice/ur/name_bajra.mp3`): باجرا
- **Punjabi** (`assets/voice/pa/name_bajra.mp3`): باجرہ
- **English** (`assets/voice/en/name_bajra.mp3`, optional): Millet (Bajra)

## name_cotton.mp3 — Crop name: Cotton
- **Urdu** (`assets/voice/ur/name_cotton.mp3`): کپاس
- **Punjabi** (`assets/voice/pa/name_cotton.mp3`): کپاہ
- **English** (`assets/voice/en/name_cotton.mp3`, optional): Cotton

## name_moong.mp3 — Crop name: Mung bean (Moong)
- **Urdu** (`assets/voice/ur/name_moong.mp3`): مونگ دال
- **Punjabi** (`assets/voice/pa/name_moong.mp3`): مونگی
- **English** (`assets/voice/en/name_moong.mp3`, optional): Mung bean (Moong)

## name_sarson.mp3 — Crop name: Mustard (Sarson)
- **Urdu** (`assets/voice/ur/name_sarson.mp3`): سرسوں
- **Punjabi** (`assets/voice/pa/name_sarson.mp3`): سرہوں
- **English** (`assets/voice/en/name_sarson.mp3`, optional): Mustard (Sarson)

## name_maize.mp3 — Crop name: Maize
- **Urdu** (`assets/voice/ur/name_maize.mp3`): مکئی
- **Punjabi** (`assets/voice/pa/name_maize.mp3`): مکی
- **English** (`assets/voice/en/name_maize.mp3`, optional): Maize

## name_barseem.mp3 — Crop name: Barseem (Clover)
- **Urdu** (`assets/voice/ur/name_barseem.mp3`): برسیم
- **Punjabi** (`assets/voice/pa/name_barseem.mp3`): برسیم
- **English** (`assets/voice/en/name_barseem.mp3`, optional): Barseem (Clover)

## grow_wheat.mp3 — Grow guide: Wheat
- **Urdu** (`assets/voice/ur/grow_wheat.mp3`): گندم. کب بوئیں: یکم تا 25 نومبر. کتنا پانی: ہر 20–25 دن بعد. کب کاٹیں: 120–140 دن.
- **Punjabi** (`assets/voice/pa/grow_wheat.mp3`): کنک. کدوں بیجو: 1 توں 25 نومبر. کنا پانی: ہر 20–25 دن مگروں. کدوں وڈھو: 120–140 دن.
- **English** (`assets/voice/en/grow_wheat.mp3`, optional): Wheat. When to sow: Nov 1–25. How much water: Every 20–25 days. When to harvest: 120–140 days.

## grow_rice.mp3 — Grow guide: Rice
- **Urdu** (`assets/voice/ur/grow_rice.mp3`): چاول. کب بوئیں: جون. کتنا پانی: کھیت گیلا رکھیں، کٹائی سے پہلے پانی نکال دیں. کب کاٹیں: 110–130 دن.
- **Punjabi** (`assets/voice/pa/grow_rice.mp3`): چول. کدوں بیجو: جون. کنا پانی: کھیت گلا رکھو، وڈھائی توں پہلاں پانی کڈھ دیو. کدوں وڈھو: 110–130 دن.
- **English** (`assets/voice/en/grow_rice.mp3`, optional): Rice. When to sow: June. How much water: Keep field wet, drain before harvest. When to harvest: 110–130 days.

## grow_bajra.mp3 — Grow guide: Millet (Bajra)
- **Urdu** (`assets/voice/ur/grow_bajra.mp3`): باجرا. کب بوئیں: جولائی. کتنا پانی: صرف خشک موسم میں ہلکا پانی. کب کاٹیں: 80–90 دن.
- **Punjabi** (`assets/voice/pa/grow_bajra.mp3`): باجرہ. کدوں بیجو: جولائی. کنا پانی: صرف سوکے ویلے ہلکا پانی. کدوں وڈھو: 80–90 دن.
- **English** (`assets/voice/en/grow_bajra.mp3`, optional): Millet (Bajra). When to sow: July. How much water: Light water only in dry spells. When to harvest: 80–90 days.

## grow_cotton.mp3 — Grow guide: Cotton
- **Urdu** (`assets/voice/ur/grow_cotton.mp3`): کپاس. کب بوئیں: اپریل–مئی. کتنا پانی: ہر 10–14 دن بعد. کب کاٹیں: 150–180 دن.
- **Punjabi** (`assets/voice/pa/grow_cotton.mp3`): کپاہ. کدوں بیجو: اپریل–مئی. کنا پانی: ہر 10–14 دن مگروں. کدوں وڈھو: 150–180 دن.
- **English** (`assets/voice/en/grow_cotton.mp3`, optional): Cotton. When to sow: April–May. How much water: Every 10–14 days. When to harvest: 150–180 days.

## grow_moong.mp3 — Grow guide: Mung bean (Moong)
- **Urdu** (`assets/voice/ur/grow_moong.mp3`): مونگ دال. کب بوئیں: وسط جون سے جولائی. کتنا پانی: ہلکا، ہر 7–10 دن بعد. کب کاٹیں: 60–70 دن، جب پھلیاں پیلی بھوری ہو جائیں.
- **Punjabi** (`assets/voice/pa/grow_moong.mp3`): مونگی. کدوں بیجو: ادھ جون توں جولائی. کنا پانی: ہلکا، ہر 7–10 دن مگروں. کدوں وڈھو: 60–70 دن، جدوں پھلیاں پیلیاں بھوریاں ہو جان.
- **English** (`assets/voice/en/grow_moong.mp3`, optional): Mung bean (Moong). When to sow: Mid-June to July. How much water: Light, every 7–10 days. When to harvest: 60–70 days, when pods turn yellow-brown.

## grow_sarson.mp3 — Grow guide: Mustard (Sarson)
- **Urdu** (`assets/voice/ur/grow_sarson.mp3`): سرسوں. کب بوئیں: ستمبر–اکتوبر. کتنا پانی: 2–3 بار ہلکا پانی. کب کاٹیں: 110–130 دن.
- **Punjabi** (`assets/voice/pa/grow_sarson.mp3`): سرہوں. کدوں بیجو: ستمبر–اکتوبر. کنا پانی: 2–3 واری ہلکا پانی. کدوں وڈھو: 110–130 دن.
- **English** (`assets/voice/en/grow_sarson.mp3`, optional): Mustard (Sarson). When to sow: Sept–Oct. How much water: 2–3 light irrigations. When to harvest: 110–130 days.

## grow_maize.mp3 — Grow guide: Maize
- **Urdu** (`assets/voice/ur/grow_maize.mp3`): مکئی. کب بوئیں: فروری–مارچ یا جولائی. کتنا پانی: ہر 10–12 دن بعد. کب کاٹیں: 90–110 دن.
- **Punjabi** (`assets/voice/pa/grow_maize.mp3`): مکی. کدوں بیجو: فروری–مارچ یا جولائی. کنا پانی: ہر 10–12 دن مگروں. کدوں وڈھو: 90–110 دن.
- **English** (`assets/voice/en/grow_maize.mp3`, optional): Maize. When to sow: Feb–Mar or July. How much water: Every 10–12 days. When to harvest: 90–110 days.

## grow_barseem.mp3 — Grow guide: Barseem (Clover)
- **Urdu** (`assets/voice/ur/grow_barseem.mp3`): برسیم. کب بوئیں: اکتوبر–نومبر. کتنا پانی: ہر 12–15 دن بعد. کب کاٹیں: پہلی کٹائی 50–60 دن.
- **Punjabi** (`assets/voice/pa/grow_barseem.mp3`): برسیم. کدوں بیجو: اکتوبر–نومبر. کنا پانی: ہر 12–15 دن مگروں. کدوں وڈھو: پہلی وڈھائی 50–60 دن.
- **English** (`assets/voice/en/grow_barseem.mp3`, optional): Barseem (Clover). When to sow: Oct–Nov. How much water: Every 12–15 days. When to harvest: First cut 50–60 days.

