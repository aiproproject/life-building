# Life Building site - Changelog

## v25.10.42
Layout stability: the page and the admin reserve the scrollbar width (scrollbar-gutter: stable). Before, the header, content and the admin sidebar shifted 15px sideways whenever a page or admin tab became tall enough to need a scrollbar (for example while content loaded, or when switching admin tabs). Tested at 1920x1080, 1440x900, 1366x768.

## v25.10.41
Contact order: intro, then the form, then the numbers + email block (one line, one card on desktop), then branches. Same order on phones (form first, numbers and email stacked after it).
Branch phone numbers on phones no longer wrap onto two lines inside the 2-column cards.

## v25.10.40
Contact on desktop (from 1100px): the three phone numbers and the email now sit on ONE line inside one card, above the form. The info/form split into two columns is gone at this width, so the contact block is one full-width block. Below 1100px the stacked layout is unchanged.
Checked at 1100, 1280 and 1440 in Arabic and 1440 in English: no overflow outside the card.

## v25.10.39
Visual review pass (real rendered pixels, 390 / 1000 / 1440).

Icons
- Footer social icons were stretched (34x44 instead of 34x34) because the footer grid stretched them. All icons are now locked square (aspect-ratio 1/1, no flex stretch).
- The map-pin button on branch cards was 40x36 on phones. Now 40x40.
- Automated check of every svg/img/icon circle on the home page at 390, 1000 and 1440: zero non-square icons.

Empty areas
- Service cards had the icon at the far end and a blank half on the wide desktop card. Icon now sits beside title and text from 700px. Services section 1641px to 1293px tall.
- Gap audit per section: no section has an internal hole; top and bottom padding follow the one section scale.

## v25.10.38
Section-by-section alignment and motion pass: every section re-measured against the same frame, one type ladder, one icon language, one motion system.

Typography
- One line-height ladder: hero title 1.18 (was 1.5), section titles 1.22 (was 1.5), card titles 1.35-1.45, body copy 1.7. Arabic headings no longer float apart from their own lines.
- One card-title size for compact cards (service, sector) and one for wide cards (project, offer, branch).

Layout
- FAQ list spans the full content frame like every other section (was 900px, flush to one side, leaving a 280px hole).
- Offers slides use two equal columns (was 1.05fr vs 1fr, a 28px difference), mosaic gaps on the spacing scale, and the offers band follows the same section rhythm as every other section.
- Hero stat cards use the same 16px radius as every other card (was 12px).
- Branch cards reserve two title lines so all four cards start their address on the same row.
- The back-to-top control in the contact CTA matches the pill height instead of floating smaller beside it.
- Removed the divider line above the live-photos block in projects.

Icons
- Every card icon is now the same 40px crimson circle with a white glyph (services and sectors), matching contact, branches and about. Service and sector cards previously used pale rounded squares, a second icon language.

Footer
- Social icons are a plain row in the footer instead of a white card, so they read as part of the footer. Footer height 203px > 173px.

Motion
- One motion system: one 24px travel, one 0.6s duration, one easing curve, one 80ms stagger (previously 18px and 36px travel, 0.6s and 0.8s durations, 110ms stagger).
- Removed the duplicate reveal rules that were overriding each other. Reduced motion keeps a short fade and never a transform.

Verification
- Frame audit at 390, 1000 and 1440 on every home section: each section's content sits on the same frame.
- Request battery 57/57, 0 failures.

## v25.10.37
Full end-to-end layout review (desktop + mobile, AR + EN, public site + admin), one unified design system.

Public site
- One frame on every page: home, about, offers, project, offer and careers now share the same 1180px content frame and the same side gutters (previously 1180 vs 1120 vs 760).
- One spacing scale (4/8/12/16/24/32/48/64/96) at every breakpoint. Removed the off-scale desktop values (20/28/40/56) that made spacing look random.
- One card: same 16px radius and 24px padding for service, sector, branch, project, gallery, FAQ, offer and about cards. Same 24px grid gap everywhere.
- One button: 40/46/52px heights, 10px radius, identical on public site and admin.
- Home order is now a journey: hero > offers > services > sectors > projects > founder > map > FAQ > contact.
- Sectors moved out of the founder section into their own section right after services (no divider lines).
- Contact is one block: phone numbers and email stacked and aligned inside a single card; at 900px+ the info and the form sit in one shared card instead of two split cards.
- Footer: brand, links on one line, copyright on one row, privacy on one small line. Footer height 251px > 203px, no extra page length.
- Grids: 2 columns on phones, 3 from 700px, 4 from 900px (gallery, branches, about projects). Projects stay 2-up with 1 column on phones.
- Header height, brand sizes and the FAQ measure are the same on every page.
- About page: sections no longer zig-zag between a full frame and a centred 760px block; headings share one edge.

Admin dashboard
- Same frame, spacing scale, card radius and button sizes as the public site.
- Panels, KPI cards, form fields, modals and sidebar items all use the one scale; KPI accent line uses the same style on mobile and desktop.
- New language control in the top bar: AR+EN shows Arabic and English fields together, AR shows Arabic only, EN shows English only. Applies to every field including dynamically generated rows (journey steps, projects, offers, branches), rewrites the "(عربي / EN)" labels to the chosen language, and remembers the choice.
- Save button collapses to its icon on phones so the top bar no longer truncates.

Code review
- 15 review passes (structure, CSS system, JS, RTL/LTR, responsive, accessibility, forms, i18n, performance, security, SEO, media, error states, dead code, consistency). Findings and fixes in QA-LOG-v25.10.37.md.
- Fixed: text clipping in the header subtitle, half-width inputs in single-language mode, double card borders in the contact block, off-scale spacing values, inconsistent KPI accent, footer height.

## v25.10.36
Slider: faster slide transition (0.42s to 0.3s) and project-photo fade (0.75s to 0.45s); touching, dragging or hovering stops autoplay so manual swipe always wins, the track no longer jumps mid-animation when you start a swipe, and autoplay resumes about 6s after you let go. About page: sectors and services are now cards with the existing icons (content unchanged). Touch test at 360/390/414 (AR/EN): swipe left = next, swipe right = previous, no autoplay jump after a swipe.

## v25.10.35
Full-team audit (design, content, AR/EN, mobile/desktop, links, performance, accessibility). Fixes: English "Why us" slide no longer overflows/clips on phones (text and buttons wrap); vendor libraries cached 7 days (faster repeat visits); sections already scrolled past always reveal (no blank areas after fast scroll/anchor jumps). No content, prices, numbers or photos changed.

## v25.10.34
Tightened the empty space between the contact section (form, channels, social) and the branches block: from about 38px plus padding to 16px on phones and 20px on desktop (spacing scale), and the heading-to-cards gap to one step. No content changes.

## v25.10.33
Branch cards centered: badge, name, address, then the icon row, then the phone number below the icons. Phone numbers now show the Egypt country code, LTR, e.g. +20 106 518 8153 (mobile) and +20 55 437 0440 (landline), in the contact section and branch cards, Arabic and English. Only the displayed text changed; tel: and wa.me links and the stored numbers are untouched. Contact section keeps left alignment, icon then number.

## v25.10.32
Removed section-entry separators: the short crimson line that grew at the top of each section (motion.js and CSS), the 1px divider lines at the top of home sections, About sections and the About hero bottom, and the rule above the branches block. Removed the 0.985 scale from the reveal so headers stay exactly aligned while revealing. Careers section headings aligned to the same start edge. Section badge, title and subtitle share one start edge on every section (checked). Scroll progress bar and the smooth reveal are unchanged.

## v25.10.31
Motion fix: the old code force-revealed everything 2.5s after page load, so scroll animation never showed. Removed it. Reveal is now stronger (36px slide, 0.8s, stagger), with a thin scroll progress bar and a line cue at each new section. Reduced motion (also Android "remove animations") now keeps a short fade instead of nothing. Hero stats count up from 0 once when seen (Latin digits, +14 unchanged). Phone numbers and email are LTR and left-aligned, icon then number, in Arabic and English. Branch cards redesigned: one column on phones, alternating tint, bigger name, readable address, number line, then one equal icon row (WhatsApp/call, directions, map).

## v25.10.30
Contact icons unified: number taps call (tel:), round icon opens WhatsApp (wa.me). Landline shows the same round icon with a phone glyph. Branch cards, contact section and social icons share one class, one size and one color. Map/direction buttons and contact heading icons match. New motion.js: gentle section reveal and a short line cue when a new section enters; stagger on card grids; respects reduced motion; opacity/transform only. Cleanup: removed CHANGES-v22/v23 (archived in CHANGELOG), removed unused topicLinksOf, README rewritten in short English, header comments added. No npm dependencies, so nothing to audit; security headers, CSRF, rate limits re-checked.

## v25.10.29
v25.10.29 - One spacing scale (8/12/16/24/32/48, larger on desktop) across home, about, offers, offer, project, careers, footer and chatbot: consistent section padding, card padding, gaps between title/meta/body/buttons, grid gaps, form fields, chips. No content change.

## v25.10.28
v25.10.28 - Project title "أعمال المحارة والواجهات بالحجر الهاشمي" tightened to "المحارة وواجهات الحجر الهاشمي". Project/featured/next-project titles now wrap balanced and clamp at two lines.

## v25.10.27
v25.10.27 - Round 2 from the independent audit. Careers: general-application option, open-jobs counter hidden when zero, clear empty-state text, Arabic title/footer. Digits: Latin everywhere except the founder text and chatbot; "11 services" corrected to 12. Home: sections reordered (projects, services, founder, map) with matching next links. Branch "directions" button and JSON-LD LocalBusiness per branch from existing data; branch address typo fixed. About: featured projects section from real project data. Server-rendered H1 on about/offers/offer/project. favicon.ico added. Arabic aria-labels. Admin path no longer listed in robots.txt (still noindex, login rate-limited).

## v25.10.26
v25.10.26 - Dark mode: all remaining crimson text (about tag/slogan/stats/signature, offer prices and ended label, project subtitle, careers file name and required marks, topic links) now uses a lighter readable red on dark backgrounds. No content change.

## v25.10.25
AR: ثغرة: ملفات الباك إند (lib/) كانت قابلة للتحميل من الموقع، اتقفلت. طرق HTTP غير GET على الصفحات بترجع 405. نقاط السلايدر ليها منطقة لمس أكبر. عناوين صفحات المشاريع بأرقام إنجليزي زي الصفحة. بانر الفورم القديم بيختفي لما تبعت الفورم التاني. ألوان الأحمر في الدارك مود بقت مقروءة (تباين كافي) في العناوين وروابط العروض ووسوم الوظائف وصفحة من نحن. إضافة main في الرئيسية والوظائف. رسائل الأخطاء ونص نجاح التقديم بصياغة مهنية.
EN: Security: backend source (lib/) was downloadable, now blocked. Non-GET methods on page URLs return 405. Larger touch area for slider dots. Project page titles use Latin digits. Sending one form clears the other form's banner. Dark-theme crimson text now has enough contrast (kickers, offer links, job tags, About group titles). main landmark added to home and careers. Visitor-facing error and success texts rewritten in professional Arabic.

## v25.10.24
AR: مراجعة شاملة (تصميم/تطوير/اختبار/زائر). إصلاح وصول الإيميل: إعدادات البريد بقت من متغيرات البيئة فتفضل بعد أي إعادة تشغيل (المستقبل aiproproject1 مؤقتاً). علامة حمراء في الأدمن لو الإيميل ما وصلش مع سبب الفشل. رسالة الشات صادقة لو الإيميل ما اتبعتش. الأرقام العربية (٠١٠...) في خانات الموبايل بقت تتحول لإنجليزي في الفورم والتوظيف والسيرفر. حد المرفقات المعروض بقى ١٢ ميجا زي السيرفر بدل ٥٠.
EN: Full QA. Mail settings now come from env vars so they survive restarts (receiver aiproproject1 for now). Red admin flag with reason when an email was not delivered. Chatbot confirmation is honest when mail failed. Arabic-Indic digits in phone fields are converted in the contact form, careers form and server. Attachment limit shown to visitors is now 12MB, matching the server (was 50MB). Env MAIL_CC=none now really means no CC.

## v25.10.23
v25.10.23 - تحسينات المراجعة الشاملة / Full-review fixes

AR: اخفاء عداد الزوار عن الزوار (يبقى العد للادمن)، روابط في الفوتر (من نحن، خدماتنا، عروضنا، الوظائف، تواصل معنا) وسطر خصوصية قصير، ارقام الاحصائيات ثابتة ومحسوبة من البيانات (سنوات منذ 2012، الفروع، الخدمات، القطاعات) بدون عد متحرك، عنوان ووصف وcanonical وJSON-LD لكل صفحة (عروضنا، كل عرض، كل مشروع، من نحن) من السيرفر، وصف بديل للصور، تقصير شعار الهيدر، سطر موافقة وتحقق من رقم الموبايل في فورم التواصل (واجهة وسيرفر)، ازالة مثال مفتاح الاسترداد في الادمن. تم التحقق: ملاحظات سلايدر الهوك سليمة عند 360/390/412، حد محاولات دخول الادمن موجود، فحص نوع وحجم الملفات على السيرفر موجود.
EN: Visitor counter hidden from the public (still counted for admin); footer links and a short privacy line; stats derived from data and stable (no counting animation); server-rendered title/description/canonical/JSON-LD for /offers, each offer, each project and /about; image alt text; shorter header tagline; consent line and phone validation on the contact form (client and server); sample recovery key placeholder removed. Verified: hook slide has no clipping at 360/390/412; admin login lockout and server-side upload type/size checks already exist.

## v25.10.22
v25.10.22 - صفحة من نحن وتحديث قسم المؤسس / About page and founder section

AR: قسم المؤسس بألوان الموقع (حد علوي قرمزي، خلفية بيضاء هادئة بدون وردي) والوسم صار "كلمة المؤسس". صفحة جديدة /about (قصتنا، رؤيتنا، الأرقام، الخدمات، القطاعات، كلمة المؤسس، تواصل) من محتوى الموقع فقط، مع رابط في القائمة والتذييل وخريطة الموقع.
EN: Founder section restyled in the site palette (crimson top edge, calm white, no pink); tag now "Founder's Word". New /about page built only from existing site content, linked from the menu, footer and sitemap.

## v25.10.21
v25.10.21 - تحسين ارقام التواصل / Contact numbers polish

AR: صفوف ارقام التواصل بحواف مدورة وزر واتساب دائري احمر ثابت (وزر اتصال لطيف للرقم الارضي)، في الوضعين الفاتح والداكن.
EN: Contact rows get rounded corners, a fixed round crimson WhatsApp button (soft call button for the landline), light and dark.

Files: theme.css (+ ?v=25.10.21)

## v25.10.20
v25.10.20 - ارقام التواصل + الاقسام بالوان هادئة / Contact numbers + colour-block sections

طلب المستخدم: مشكلة في ارقام التواصل، والموقع يتقسم باقسام بالوان رايقة.
User: contact numbers broken; site divided into calm colour sections.

AR: ارقام التواصل: قائمة مرتبة، كل رقم في صف كامل بخط كبير وايقونة اتصال موحدة وزر واتساب دائري ثابت. الاقسام: خلفيات هادئة متبادلة (وردي فاتح، رمادي ازرق، كريمي) مع فاصل رفيع، في الوضعين الفاتح والداكن. قائمة الخريطة على الموبايل صارت شبكة عمودين كاملة بدل شريط مقصوص.
EN: Contact numbers: aligned full-width rows, large numbers, uniform call icon, fixed round WhatsApp button. Sections: alternating soft tints with thin dividers (light + dark). Map stop list on phone is a full 2-column grid instead of a cropped side scroller.

Files: theme.css (+ ?v=25.10.20)

## v25.10.19
v25.10.19 - عروض بشكل اعلان: سعر وتاج خصم / Ad-style offers: price line + discount badge

طلب المستخدم: العرض يكون كبير وكويس، فيه سعر المتر وتاج "% خصم" فوق الشمال.
User: big, good-looking offer with a per-meter price line and a "% discount" tag at top-left.

AR: حقول جديدة اختيارية لكل عرض في الادمن: سطر السعر (عربي/English)، السعر القديم، ونسبة الخصم %. يظهر تاج "خصم %" كبير فوق يسار الصورة في السلايدر وكولاج عروضنا وصفحة /offers وصفحة العرض، وسطر السعر الكبير على الكارت. الحقول فارغة = لا يظهر شيء. لا ارقام مخترعة على الموقع.
EN: New optional per-offer admin fields: price line (AR/EN), old price, discount %. A large discount badge sits top-left on the slider, hub collage, /offers cards and offer page, with a large price line. Empty = nothing shown. No invented numbers on live.

Files: app.js, admin.js, offer.js, offers.js, lib/bake.js, theme.css, project.css (+ ?v=25.10.19)

## v25.10.18
v25.10.18 - كارت عروضنا يعرض العروض نفسها / Hub card shows the real offers

طلب المستخدم: العروض تظهر داخل كارت "عروضنا" نفسه.
User: the offers themselves should appear inside the "Our offers" card.

AR: الصورة الكبيرة في كارت "عروضنا" صارت مجمّعة 2×2 من صور العروض الفعالة (حتى 4) مع اسم كل عرض، وتتحدث تلقائيا من الادمن. بدون عروض يرجع الشكل السابق. الارتفاع موحد.
EN: The hub card image is now a 2x2 collage of the active offers (up to 4) with titles, driven by admin. Falls back to the icon panel with no offers. Equal height kept.

Files: app.js, theme.css (+ ?v=25.10.18)

## v25.10.17
v25.10.17 - اربع باقات ضمن الكود الاساسي / Four seeded packages

طلب المستخدم: اربع باقات مختلفة (تأسيس، تشطيب، إشراف، كاد) داخل الكود الاساسي ويتحكم فيها من الادمن.
User: four packages (foundation, finishing, supervision, CAD) in the base code, editable from admin.

AR: اضافة 4 عروض اساسية: باقة التأسيس، باقة التشطيبات، باقة الإشراف، باقة الكاد والمخططات. النصوص والصور من محتوى الموقع الحالي فقط، بدون اسعار او تواريخ. تظهر في السلايدر وصفحة /offers ولكل منها صفحة، وزر واتساب "اسأل عن الباقة". قابلة للتعديل والحذف من الادمن. موجودة في بيانات البداية فلا تضيع مع النشر.
EN: Four base offers seeded in code (Foundation, Finishing, Supervision, CAD & Drawings), existing site wording/images only, no prices/dates. Editable/deletable in admin; survive deploys.

Files: data/site-content.json seed (+ ?v=25.10.17)

## v25.10.16
v25.10.16 - عرض "باقة التشطيبات" / Finishing Package offer

طلب المستخدم: اضافة عرض باقة التشطيبات بتصميم الصفحة.
User: add the finishing package offer using the page's design.

AR: اضافة عرض "باقة التشطيبات" فعال يظهر في السلايدر وفي صفحة /offers وله صفحة خاصة. النص والصورة من محتوى الموقع الحالي (خدمة التشطيبات والديكورات وصورة اعمال الحجر الهاشمي). بدون اسعار او تواريخ مخترعة، وزر واتساب للاستفسار. يمكن تعديله او حذفه من الادمن (العروض والباقات).
EN: Added an active "Finishing Package" offer (slider, /offers and its own page) using existing site wording and image only. No prices or dates; WhatsApp button. Editable/removable in admin.

Files: data/site-content.json (+ ?v=25.10.16)

## v25.10.15
v25.10.15 - كارت عروضنا + صفحة /offers + اصلاح الفراغ والازرار / Offers card, /offers page, gap + buttons fix

طلبات المستخدم: كارت للعروض، فراغ تحت الكارت بعد الازرار، ازرار شريحة "لماذا لايف" في صف واحد.
User: offers card, empty gap below buttons, why-us buttons on one row.

AR:
- كارت "عروضنا" ثابت في السلايدر يفتح صفحة /offers. الصفحة تعرض كل العروض الفعالة (كل عرض يفتح صفحته)، وبدون عروض تظهر "عروض جديدة قريبا" مع زر واتساب. اي عرض يُضاف من الادمن يظهر تلقائيا. لا عروض او اسعار مخترعة.
- اختفى الفراغ اسفل الكروت: الصورة تأخذ المساحة الزائدة والازرار في الاسفل، وكل الشرائح بنفس الارتفاع.
- ازرار شريحة "لماذا لايف" في صف واحد ("احجز استشارة" و"مشاريعنا").
EN:
- Permanent "Our Offers" card in the slider opens /offers listing all active offers; with none it shows "New offers coming soon" + WhatsApp. Added offers appear automatically. Nothing invented.
- No empty space under buttons: image absorbs spare height, equal-height slides kept.
- Why-us buttons on one row with shorter labels.

Files: app.js, index.html, offers.html, offers.js, lib/bake.js, server.js, Dockerfile, theme.css, project.css (+ ?v=25.10.15)

## v25.10.14
v25.10.14 - كل الشرائح بنفس الارتفاع / Equal-height slides, no jump

طلب المستخدم: السلايد كان يكبر ويصغر فجاة اثناء الحركة لان ارتفاع الكروت مختلف.
User: slider jumped taller/shorter while moving because card heights differed.

AR: كل الشرائح (المميزات والعروض والمشاريع) بنفس الارتفاع الان، وتم ايقاف تغيير الارتفاع مع كل شريحة، فتتحرك بسلاسة بدون قفزات. الصورة تبقى مربعة، والمساحة الزائدة تذهب للنص.
EN: All slides now share one fixed height; per-slide height resizing removed, so swiping has no jumps. Image stays square; spare space goes to the text area.

Files: app.js, theme.css (+ ?v=25.10.14)

## v25.10.13
v25.10.13 - صفحة لكل عرض + صورة مربعة اكبر + سحب اسلس / Offer pages, bigger square image, smoother swipe

طلب المستخدم: صورة اكبر وقريبة من المربع، سحب اسلس، كارت للعرض يفتح صفحة العرض، وتصميم بسيط.
User: bigger near-square image, smoother swipe, offer card opens its own page, keep it simple.

AR:
- صورة الشريحة على الموبايل مربعة تقريبا (1:1) بدل الشريط القصير.
- سحب اسلس: منحنى حركة ناعم، وانتقال بالسرعة (سحبة سريعة قصيرة تكفي)، ومنع الضغط الخاطئ اثناء السحب.
- كارت العرض (الصورة والعنوان) يفتح صفحة خاصة /offer/رقم-العرض: صورة، عنوان، نص، تفاصيل، مدة العرض، وازرار.
- الادمن: حقل جديد "تفاصيل صفحة العرض" (عربي/English) في كل عرض. العروض المخفية تعطي 404، والعروض الظاهرة تدخل في خريطة الموقع.
EN:
- Slide image is near-square (1:1) on phone.
- Smoother swipe: softer easing, velocity-based snap, accidental taps suppressed while dragging.
- Offer card (image + title) opens a dedicated /offer/<id> page: image, title, text, details, period, buttons.
- Admin: new "Offer page details" field (AR/EN) per offer. Hidden offers return 404; visible offers are in the sitemap.

Files: app.js, admin.js, lib/bake.js, server.js, offer.html, offer.js, project.css, theme.css, Dockerfile (+ ?v=25.10.13)

## v25.10.12
v25.10.12 - سلايدر: سحب باللمس، شرائح مضغوطة، ادارة من الادمن / Slider: swipe, compact slides, admin control

طلب المستخدم: السلايدر مفتوح وكامل، سحب باللمس يمين/شمال، ادارة كل شيء من الادمن، عروض وباقات مع المشاريع، وتصميم بسيط غير طويل.
User: open fully visible slider, touch swipe, manage everything from admin, offers/packages mixed with projects, shorter simpler slides.

AR:
- سحب باللمس: تتبع الاصبع ثم ينتقل للشريحة التالية/السابقة (يمين/شمال)، مع بقاء التمرير الرأسي طبيعي.
- الشرائح مضغوطة: صورة عريضة قصيرة (140px على الموبايل)، ونص وازرار بسيطة؛ ارتفاع السلايدر يتبع الشريحة الحالية بدون فراغات.
- ترتيب مختلط: العروض والمشاريع بالتناوب بعد شريحة "لماذا لايف بيلدنج".
- الادمن (تبويب العروض): تحكم في اظهار شريحة "لماذا"، اظهار احدث المشاريع تلقائيا وعددها (0-6)، واضافة اي عدد من العروض/الباقات (صورة، عنوان، نص، زرّان، تواريخ، ترتيب، اخفاء).
EN:
- Touch swipe: slide follows the finger, then snaps to next/previous (left/right); vertical scroll stays natural.
- Compact slides: wide short image (140px on phone), simple text and buttons; slider height follows the active slide, no empty gaps.
- Mixed order: offers and projects alternate after the "why us" slide.
- Admin (Offers tab): toggle the why-us slide, toggle latest projects and set their count (0-6), add any number of offers/packages (image, title, text, two buttons, dates, order, hide).

Files: app.js, admin.js, lib/bake.js, theme.css (+ ?v=25.10.12)

## v25.10.11
v25.10.11 - ايقونات واراقام الهاتف / Phone icons and numbers unified

طلب المستخدم: ايقونات الهاتف غير متساوية والارقام صغيرة في كروت الفروع وقسم التواصل.
User: phone icons uneven, numbers too small in branch cards and contact section.

AR:
- قسم التواصل: ايقونة اتصال وايقونة محادثة بنفس الحجم والسمك واللون، والارقام اكبر (1rem).
- كروت الفروع: ايقونة الهاتف 16px ورقم اكبر، وزر الموقع 36px بايقونة 18px.
- ازالة الايقونة الزائدة بجانب الارقام التي بدون واتساب.
EN:
- Contact: call and chat icons now share size, stroke and colour; numbers enlarged to 1rem.
- Branch cards: 16px phone icon, larger number, 36px pin button with 18px icon.
- Removed the stray extra icon next to numbers without WhatsApp.

Files: theme.css (+ ?v=25.10.11 in 404/admin/careers/index/project.html)

## v25.10.10
v25.10.10 - توحيد الايقونات + زوايا اهدأ + بطاقات عمودين / Unified icons, calmer radii, two-column cards

طلب المستخدم: ايقونات متشابهة ومتناسقة مع التصميم، الصور والبطاقات اقل استدارة، وبطاقات صفحة المشروع في عمودين.
User: consistent icons, less-rounded images/cards, two-column cards on phone.

AR:
- الايقونات: عائلة واحدة، سمك خط واحد (1.75)، احجام موحدة حسب الموضع (16 / 18 / 20).
- الزوايا: تقليل نصف القطر في كل الموقع (8 / 12 / 14) بدل (10 / 16 / 22)، وتطبيقه على صفحة المشروع والنوافذ.
- صفحة المشروع: السابق/التالي ومشروعات اخرى في عمودين على الموبايل.
- المشاريع في الصفحة الرئيسية: عمودان على الموبايل.
EN:
- Icons: one family, one stroke weight (1.75), unified sizes by context (16/18/20).
- Radii: site-wide scale reduced to 8/12/14 (was 10/16/22), applied to project page and sheets.
- Project page: previous/next and other projects in two columns on phone.
- Home projects grid: two columns on phone.

Files: styles.css, theme.css (+ ?v=25.10.10 in 404/admin/careers/index/project.html)

## v25.10.9
v25.10.9 - زر الموقع بجانب رقم الهاتف في كروت الفروع / Branch cards: pin beside phone

طلب المستخدم: زر الموقع في كروت الفروع تحت رقم الهاتف وبيشد الصفحة لتحت - عايزه جنب الرقم في نفس السطر.
User: the branch-card location button stretched the cards - put it beside the phone number.

AR:
- كروت الفروع على الموبايل: رقم الهاتف وزر البين الصغير في سطر واحد، والكروت اقصر بشكل ملحوظ.
EN:
- Branch cards on mobile: phone number and a small 38px pin button share one row; cards are noticeably shorter.

Files: theme.css (+ ?v=25.10.9 in 404/admin/careers/index/project.html)

## v25.10.8
v25.10.8 - ازرار الموبايل جنب بعض / Mobile button pairs side by side

طلب المستخدم: الزرارين في كارت "عايز مشروع زي ده؟" كانوا تحت بعض - ليه مش جنب بعض.
User: the CTA card buttons were stacked - put them side by side.

AR:
- كارت الدعوة في صفحة المشروع: الزراران (اطلب معاينة / واتساب) جنب بعض بالتساوي، والكارت متمركز.
- شرائح السلايدر (احدث المشاريع/العروض): الزراران (شاهد المشروع / واتساب) جنب بعض بدل سطرين.
EN:
- Project page CTA card: both buttons side by side, equal width, card centered.
- Slider slides (latest projects/offers): both buttons side by side instead of two rows.

Files: theme.css (+ ?v=25.10.8 in 404/admin/careers/index/project.html)

## v25.10.7
v25.10.7 - اعادة هيكلة الالوان وتبسيط التصميم / Calm palette restructure + simplification

طلب المستخدم: اللون الاحمر قوي - اعادة هيكلة الالوان كلها لتكون اريح للعين، تصميم منسق اكثر، حاويات اقل، وبساطة في كل الموقع.
User request: the red is too strong - restructure the whole palette to be easier on the eye, more coordinated, fewer containers, simpler everywhere.

AR:
- قسم المؤسس: خلفية هادئة عاجية دافئة مع لمسة خفيفة جدا من القرمزي بدل الشريط الاحمر العميق.
- شريحة "ليه تختارنا": الصورة تظهر تحت غطاء داكن هادئ مع تلميح قرمزي خفيف بدل التدرج الاحمر القوي.
- صفحة المشروع - شريط الدعوة (CTA): بطاقة محايدة بحدود خفيفة وعنوان قرمزي بدل الكتلة الحمراء الكبيرة، والازرار اصبحت قرمزية/محددة بشكل متسق.
- بطاقة معلومات المشروع: حاوية واحدة هادئة بدون ظل، وخلايا بسيطة بفواصل رفيعة بدل صناديق داخل صناديق.
- بطاقة المؤسس بدون ظل ثقيل فوق الخلفية الهادئة.
EN:
- Founder section: calm warm ivory band with a whisper of crimson instead of the deep red band.
- Why-us slide: photo under a calm dark veil with a subtle crimson hint instead of the heavy red gradient.
- Project page CTA: neutral bordered card with a crimson title instead of the big red block; consistent crimson/outline buttons.
- Project info card: one quiet container, no shadow, plain cells with hairline dividers instead of boxes-in-boxes.
- Founder card without heavy shadow on the calm band.

Files: theme.css, project.css (+ ?v=25.10.7 in 404/admin/careers/index/project.html)

## v25.10.6
- Founder message section: the backdrop band is now the site's own deep crimson (same gradient as the CTA bands), white section title and tag pill on top, card unchanged. Works in light and dark.
- Project page: the faint pink step line and the legacy pink facts band now use brand-crimson tints, so no off-palette pink remains.

## v25.10.5
- Hero slider: slide 1 "why us" is now followed by automatic "latest projects" slides (image, name, location, two buttons: view the project + WhatsApp), then the admin-managed offers. One auto-rotating slideshow, one set of indicators, 5s auto-advance.
- Project cards: the round arrow button is gone; tapping the image itself opens the project page.
- Project page: country, type, and the sector/services chips now sit in one tidy container (clean grid, dashed divider, wrapped pills, RTL-correct).
- Project map fixed: the Leaflet stylesheet was loading with media="print" so its positioning rules never applied on screen (tiles stacked inline = misplaced tiles and white gaps). Map now uses Esri World Street Map (clean warm basemap, Arabic labels, works at every zoom) and re-measures after layout.
- Home map: same stylesheet fix, same readable basemap as the default style (replaces the blank grey/beige canvas at country zoom), tiles always fill the box after layout shifts.
- Also fixed by the same root cause: the Google Fonts links (Cairo etc.) had the same media="print" pattern and never applied; the real brand fonts now load.
- Founder message section: soft brand-tinted backdrop band behind the card (light + dark), refined, copy untouched.

## v25.10.4
- Hero slider: the "why us" card is now slide 1 of the offers slider (same slider, same auto-advance, two buttons per slide). Admin offers follow it. With no active offers the slider still shows the why-us slide alone, bars hidden, no auto-advance. The old static card under the hero was removed.
- Services: every service in each group is shown (4 / 6 / 2 cards), two per row on mobile. The "all services" button was removed.
- Contact: phone numbers are plain numbers with no boxes or pills, each with a small theme-colored WhatsApp glyph (the third number with a neutral call glyph). On mobile the numbers take the full card width on one line.
- Branches: two columns on mobile, with the phone and the map button inside each card.
- Closing CTA: shortened to "جاهز نبدأ مشروعك؟ تواصل معنا" / "Ready to start? Talk to us", restyled on one line in the brand color.
- Founder message: rebuilt on the site's own card language (surface, 1px border, standard radius, soft shadow, no side bar, no quote mark, no gradient). Copy unchanged.
- Slider slides share one height on mobile so the image fills the card instead of leaving a gap.

## v25.10.3
- New Offers and packages slider under the hero: admin tab (add, edit, delete, reorder, show/hide), image upload, title and short text AR/EN, up to two buttons per offer with their own label, link and on/off switch (default WhatsApp, theme colored), optional start/end date so expired offers hide themselves. Empty by default; the whole section stays hidden while no offer is active. 5s auto-advance, smooth slide, pauses on hover/touch, swipe, rectangular segmented indicators, reduced-motion respected, light/dark, AR/EN. Stored in site content, so it is part of export/backup. Content roles can manage it (same permission as the other content tabs). Links limited to http(s), relative, #, mailto, tel.
- The "why us" card moved from under the hero to the end of the founder section (same copy, same two buttons), so the slider takes its place.
- Services: all cards of every group are visible, two per row (4, 6, 2). The redundant "all services" button was removed.
- Contact: the three phone numbers always share one row at 390px, with the WhatsApp/call button under each number.
- Founder message: brand-tinted card with accent bar, soft quote mark, highlighted pull-quote line and signature grouped under a thin accent line (copy untouched, light and dark).
- Map re-fits once the stops have loaded.

## v25.10.2
- Visual fixes from the user's phone screenshots: project card icons render again (five missing inline icons added), slide indicators are now segmented bars (active one crimson and wider), the map has a fixed height with tiles kept inside it and re-measures on visibility, resize and tab switch, contact phone numbers sit on one row with clear crimson WhatsApp buttons, service cards are two per row on mobile, and the founder card frame is restored as a light themed card.
- Handwritten-style founder signature (Aref Ruqaa / Great Vibes) with the confirmed name, a thin rule and the title below.
- WhatsApp green removed everywhere: all buttons follow the site theme (crimson / rose / neutral) in light and dark, including the 404 page and the chat CTA; the WhatsApp icon and label stay.
- HEAD requests are answered wherever GET is allowed (was 405).
- Assistant: instant deterministic replies for short greetings and for call-button questions with no model slot, quote characters normalized before dedupe, and streamed text now equals the final reply exactly.
- Content grids (projects, services, sectors, gallery, branches) rendered server-side into the raw HTML from site-content.json.
- Professional Modern Standard Arabic across visitor-facing wording; chatbot copy and the founder's message left untouched.
- Admin: mail config shows the stored CC list truthfully (empty means no CC).

## v25.10.1
Follow-up fixes found in post-release verification:

- Fixed a regression introduced in v25.10.0: the non-blocking font/leaflet stylesheet tags used inline onload handlers, which the site CSP (script-src 'self') blocks - fonts and the project-page map CSS would never load. The flip now runs from the same-origin theme-boot.js (CSP-safe), same non-blocking behaviour.
- Fixed a module-dispatch fall-through from the v25.10.0 handleApi split: handlers that answered via return sendJson(...) returned undefined, so the dispatcher fell through to the 405/404 handler after the response was sent ("Cannot set headers after they are sent" in logs; client responses were still correct). The dispatcher now also stops when the response is already sent. Verified: full request battery re-run with zero double-response errors and identical results.

## v25.10.0
Full external-review hardening + paid-hosting readiness (28/28 findings addressed):

SECURITY
- Auth: async scrypt (no event-loop block); session kill-switch (authVersion) so password reset/change kills every stolen cookie instantly; revocations survive restarts; recovery code now 8 digits with a 5-try counter; rate limits read the last (proxy) X-Forwarded-For entry, not the client-controlled first; ADMIN_PASSWORD_HASH+SALT env vars can own the owner password (file is fallback, never overrides env); origin checks on all public POSTs.
- Inquiries/careers: body caps 70->22MB (413), attachments 50->12MB each, 250MB total-disk quota (507), validation before any disk write (no orphan files), import status whitelist, unescaped status in admin fixed.

RELIABILITY (paid-hosting ready)
- DATA_DIR/UPLOADS_DIR env: point at a disk and everything (content, inquiries, applications, CVs, uploads, admin auth, mail config) persists - verified by a two-boot simulated-disk test, including an image uploaded before restart still loading after it.
- Uploads served from UPLOADS_DIR with repo fallback: a redeploy never breaks an image URL.
- Full backup export /api/admin/backup (content+inquiries+applications+jobs) works on the free plan today; admin Export button now uses it.
- Admin content saves use optimistic versioning (no lost concurrent writes); file-lock on all JSON writes; per-IP-per-day visit counting.
- render-paid.yaml: one-apply upgrade blueprint (starter plan + 1GB disk mounted at DATA_DIR). Free render.yaml untouched.
- Graceful shutdown (SIGTERM/SIGINT drain) + request/header/keep-alive timeouts; hardened Dockerfile (non-root, selective COPY) + .dockerignore.

AI ASSISTANT
- Single-pass model pipeline with 75s/55s deadlines (was: every model tried twice + 9s sleeps); sanitizer/leak/lang pipeline now also on the non-stream path; sub-12-char Arabic replies no longer dropped; SMTP sends attachments, 45s timeout, EHLO check; chat panel a11y (aria-modal, focus trap, Escape, live-region fixed).

PERFORMANCE
- /api/content: ETag + 304 + 30s cache (was no-store); client skips the duplicate render when content is unchanged; fonts + leaflet.css no longer render-block; hero srcset 480/768/1200 with AVIF/WebP negotiation; 358KB lucide fetch removed (icons already inline); theme observer no longer rescans every streamed chat token; reduced-motion stops all launcher animations.

STRUCTURE
- handleApi (1150 lines) split into lib/api modules by area (assistant, auth, content, careers, inquiries, media, mail); routes + behaviour identical - proven by a 57-request battery run before and after the split (all rows identical).

VISITOR-FACING HONESTY
- Arabic defaults baked into empty labels (page has substance before JS); soft-404 project URLs now return real 404; forms never say "sent" when mail is off - they say "received and saved"; admin shows a plain warning when storage is temporary / auth is env-managed / mail is off.

## v25.9.9
إصلاح نسخة المساعد: فحص آلي deterministic على كل رد — دمج الكلمات المكررة المتجاورة ومنع ذكر أي زر غير موجود فعليًا (أي زر غير حقيقي يتحول لـ «ابدأ مشروعك الآن») مع تحديث موجه النظام ليعرف الأزرار الحقيقية فقط؛ صفحة 404 المنسقة تُعرض لأي طلب GET/HEAD لمسار غير معروف بغض النظر عن Accept ويبقى text/plain لغير GET؛ ردود 405 تحمل ترويسة Allow بالطرق الصحيحة لكل مسار.

## v25.9.8
مراجعة شاملة وتطوير: ضغط gzip/br للواجهات، تحويل الصور AVIF/WebP مع بديل تلقائي، تقليل الخطوط، تحميل مؤجل للأيقونات، حماية /api/assistant من الضغط (طابور + 429 + Retry-After + بديل محلي بدون انقطاع)، رد 405 للطرق الخاطئة، الخدمات في 3 مجموعات مع صفحة كل الخدمات، قسم أسئلة شائعة مع FAQPage schema وLocalBusiness لكل فرع، تحسين نقاط سلايدر المشاريع، سهم فتح المشروع، تقليم ترويسة الإنجليزية، خريطة داكنة في الوضع الداكن، prefers-reduced-motion و:focus-visible، صفحة 404 بهوية الموقع وزر واتساب، شريط كيف بنختار في الوظائف، دردشة أهدأ: رسائل أقصر وزر واتساب واحد وروابط وسوم نظيفة، إجابة سعر بلا أسعار منشورة + استشارة مجانية، manifest وأيقونات PWA، meta لكل مشروع، وعدم اختراع أي بيانات.

## v25.9.7
Final polish: real WhatsApp glyph and 40px social circles inside 44px hit areas; 52px main CTA buttons; consistent Western digits in rendered text (stored content and inputs unchanged); shared project/careers header source; optional career details folded; exact bundled photo dimensions; one shared /api/content request per page. Founder monogram contrast and dark upload guidance improved. Checked home/project/careers at 420 and 1280: no overflow, 65px headers, 160px brands, all touch targets at least 44px. No inquiry/application submitted.

## v25.9.6
Map: overlapping pins merge into numbered cluster badges that zoom in on tap (screen-space clustering, re-clusters on zoom), plus a small legend (project / branch / cluster, AR+EN). Mobile menu: animated open/close, X icon while open, closes on Escape, outside tap, link tap and resize to desktop; 46px link targets. Founder letter redesigned: section header on top, quote leads, monogram signature, story-first order on mobile.

## v25.9.5
Desktop: hamburger hidden next to the full nav. Same 160px brand on all pages. Slide dots, social icons, branch links, consent checkbox now have 44px hit areas (audited at 420 and 1280, zero targets under 44).

## v25.9.4
One header (64px, 44px controls) on home, project and careers; 44px touch targets across the site (nav, pills, map controls, phone links, card buttons, footer links, checkbox rows, search); chat contact row shown once (inline only when the sticky bar is hidden). Server caps verified on a throwaway copy.

## v25.9.3
One header system: project and careers pages now share the same header controls (logo, theme icon, language icon, back arrow). Careers header has no second CTA.

## v25.9.2
Careers: length caps on text inputs and the link field; touch targets 44px for brand links and header buttons on careers and project pages.

## v25.9.1
Chat: topic chips re-offered after every reply; contact row shown once (inline only when the sticky bar is hidden); replies under 12 chars or wrong language use the local answer; deterministic local answers for jobs, sectors, services, branches (e.g. Alexandria) and project/location questions with project links; Arabic job-word regex fixed.

## v25.9
Security: login lockout per IP+username with progressive delay (no global lock); recovery endpoint is generic (no masked email) with global rate cap; AI replies in the wrong language or JSON-looking replies are discarded; jobs knowledge cut by whole items. Chat: contact buttons now inline after every reply (hidden before when keyboard was open), local smart answers (services, projects, jobs, sectors, contact, request) used by chips and as fallback when the AI fails, never a dead error; chat no longer reopens across pages and the button hides while a form field is focused; chat button is draggable, snaps to an edge, remembers position (48px).

## v25.8.2
Fix: seed project-to-sector/service links in the deployed default content (v25.8.1 had them only locally). Sector/service sheet now lists related projects live.

## v25.8.1
Sector/service sheet: tap a sector or service to see what it is, related projects with key facts, link to the project page, ask/WhatsApp, and other sectors. Deep links #sector=ID and #service=ID. Project page shows its sector and service chips linking back. Admin: link projects to sectors and services. Seeded links from existing project text. Vision section is first after stats (verified order).

## v25.8
AI: model pool with cooldown and round-robin, smaller per-language prompt, reply cache. Phone numbers in one box. Admin: users and roles with per-section none/view/edit, enforced on the server. ADMIN_PASSWORD_HASH/SALT env support.

## v25.7.9
- QA: chat panel sits above the header (close button always reachable); assistant retries all models twice with a short backoff before failing; replies stay in one language; map tabs 44px; dark section badges lighter; service/sector descriptions not truncated; counters finish in 0.6s; form fields have max lengths.

## v25.7.8
- Review fixes: chat button 48px and 16px from the edge, extra bottom space so it does not cover content; hero visitor counter removed (footer keeps one); careers and project wordmark colors match home (dark mode uses a lighter rose); careers EN placeholder translated, no auto-focus on the name field, normal crimson focus ring; founder quote size 18px/1.8; dark service icon tiles brighter.

## v25.7.7
- Safety: AI keys are bound to their provider host. Changing the base URL never reuses another provider's key; with no key saved for the new provider the assistant stays off and admin shows 'key needed'.

## v25.7.6
- Chat: with the keyboard up or a short screen the 3-button row and chips hide so the last message and the input stay visible.
- Admin AI settings: provider presets (Groq, OpenAI, OpenRouter/Qwen, Qwen, Together, custom) fill base URL and model order; settings saved in admin now take priority over Render env values (env stays the fallback after each redeploy). Key stays write-only.

## v25.7.5
- Header on every page: wordmark always English (LIFE BUILDING) on the left, controls (theme, language, menu, apply) on the right in AR and EN.
- Project CTA card: both buttons are real buttons, same size (filled white + outlined).
- Chat: curly quotes around project tags removed.

## v25.7.4
- Chat: compact floating panel on mobile (56% height, side margins, keyboard-aware). Action buttons unified (two outlined, one crimson primary). Project names are inline tappable tags inside the sentence instead of full-width buttons.

## v25.7.3
- Chat: suggestion chips sit right under the welcome message, panel resizes above the phone keyboard (header stays visible), project links are one line each and not duplicated.
- Careers: hook line for applicants in the hero, the 4 stats on one row.

## v25.7.2 (hotfix)
- Careers and all pages: inline icons now keep their requested size (style attribute was not copied, icons rendered huge). Default 18px, class sizes still apply. Checked home, project, careers, contact in AR/EN, light/dark at 420px: no oversized icons, no leftover placeholders.
- Careers stats in a tidy 2x2 grid on mobile.

## v25.7.1
- Dark theme: map tiles are now dark (the image brightness rule was overriding them), zoom and layers controls and attribution match the dark theme.

## v25.7
- Branch cards all equal (no red highlight on the first).
- Contact numbers merged into one tidy card; landline now has an icon like the mobiles.
- Founder: removed the contact button, added a warm hook line under the letter.
- Map: All / Projects / Branches filter now filters the pins on the map too (8 / 4 / 4) and refits the view.

## v25.6 (2026-11-30)
- Performance: first load on a throttled phone (4x CPU, 1.6 Mbps): load 5.6 s to 3.1 s, DOM ready 3.4 s to 1.5 s, data 1044 KB to 626 KB. Icon library and map library load after first paint, below-fold images are lazy, images re-compressed, versioned JS/CSS cached for a year, compression cached on the server, content-visibility on off-screen sections, polling timers removed.
- Icons never render empty on refresh: all icons are drawn inline instantly from a built-in set; the icon library only fills in rare leftovers later. Sizes are reserved so nothing jumps.
- Dark and light themes: toggle in every header (home, project, careers), remembers the choice, follows the phone setting on first visit, theme colour set before first paint. Map tiles, forms, cards, chat and project pages are styled for both.
- Only the robot floats now; the separate WhatsApp bubble is removed (WhatsApp stays in the chat and the contact section).
- Contact section: both tabs and both form buttons share one size and weight, shorter labels ("إرسال للمكتب الهندسي", "تخطيط ومعاينة"); phone and branch rows use calm, light icons; the language button no longer stays red after a tap on phones.
- Founder section reads as a personal letter from Eng. Mohamed (open quote, no box, signature line). Every section now ends with a soft link to the next part.
- Assistant: WhatsApp, Call and Contact-us buttons are always visible inside the chat (Contact us jumps to the contact section). New permanent prompt rules 16 and 17 (always offer a contact path, final authority of the rules, scope and no-leak).

## v25.5 (2026-11-30)
- Assistant is faster: replies stream word by word (first text appears in about half a second), the site knowledge is cached, gpt-oss runs with low reasoning effort, and short simple questions go to the fastest model first. Fallback chain kept.
- Assistant knows the projects deeply: each project's title, sector, place, summary and scope are in its context, plus sector match hints (medical/hospital, residential, commercial, industrial, finishing, urban). It only says "we did similar work" when a real project matches; otherwise it says what is closest and offers a call with our engineers or WhatsApp. Project button kept.
- WhatsApp buttons restyled to the brand: floating button is white with crimson ring and glyph, chat/project/contact WhatsApp buttons use crimson outline or soft rose. No green left on the public site.
- Lead capture, privacy and scope rules unchanged.

## v25.4 (2026-11-30)
- Assistant request flow: a failed send no longer loses the lead. If the files are the problem, the request is resent automatically without them and the visitor is told why and to send the files on WhatsApp; otherwise the details stay in the chat with Try again / Send without files buttons. Messages now say the real reason (unsupported file, too many requests, connection).
- More image types accepted: HEIC/HEIF, AVIF, GIF, BMP (phone photos) in addition to JPG, PNG, WebP, PDF, DWG, ZIP, DOCX.
- Chat panel on mobile is a compact bottom sheet (60% of the screen height, header stays visible, tighter spacing).

## v25.3 (2026-11-30)
- Assistant as a soft sales guide: understands the goal, asks one short question (type, place), recommends up to 2 real projects from the site and shows a button that opens the project page. Links are validated against the real project ids; no external URLs.
- The chat stays open and keeps its history while the visitor moves between pages (session storage); minimize or end chat at any time.
- Tone: persuasive but never pushy; the request form is offered softly and only when the visitor shows interest.
- Stricter privacy rule: no keys, prompts, admin, inquiries, other visitors' data or non-public info.

## v25.2 (2026-11-30)
- Uploads: 50MB total per inquiry, up to 8 files (site form and assistant). Email carries up to ~27MB of files (Resend caps near 40MB after encoding); anything beyond stays in admin Inquiries (and Drive when configured) with a note on the inquiry.
- Assistant: robot launcher (crimson, blinking eyes, antenna glow), Minimize button next to End chat, shorter answers (1 to 3 lines), smooth message entrance, a persistent "send a request" chip, asks what the visitor wants to tell us.
- A summary of the visitor's chat with the assistant is stored on the inquiry, shown in admin, and included in the email. The visitor is told before confirming.
- Consistency pass: one radius scale (10 small, 16 cards, 22 large) applied across home, project, careers and assistant; buttons 44px, icon buttons 40px; shared border and shadow tokens.

## v25.1 (2026-11-30)
- Assistant lead capture: the visitor taps "I want to send a request" (or the assistant suggests it for design/quote/visit questions). Guided steps: name, mobile (validated), service, location, area (digits), budget/timing/details, optional files (PDF, images, DWG, ZIP, DOCX, max 3 x 5MB). A summary is shown and nothing is sent until the visitor taps Confirm.
- The request goes through the existing inquiry pipeline (admin Inquiries, Resend email, Drive sync if configured), tagged "Request from website assistant" with the page path. The model never handles personal data; the form logic is fixed code with validation and the existing per-IP inquiry rate limit.
- Assistant guides unsure visitors with one short question and a next-step suggestion; scope and protections unchanged.

## v25.0 (2026-11-30)
- Project page is now one journey: idea, design, execution, supervision, handover, as a light timeline. The project's own text, scope points and photos sit inside the steps; the map closes the story at handover. The separate slogan strip is gone.
- Gallery: no lone half-width tile.
- Checked: HTML is served no-cache and assets carry ?v=, so phones pick up each release on reload.

## v24.9 (2026-11-30)
- Project page rebuilt as a story: hero, one-line lead, even soft-rose facts strip (country, type; location shown once in the hero), about, scope, flowing gallery, map, hook line (design, build, supervise, deliver), CTA.
- Header: brand fixed in the same place in Arabic and English, clear text language pill (EN / عربي), no grid or translate icons.
- Map: proper crimson pin (inline SVG, no broken marker image), softer tiles, clamped zoom, open-in-maps icon, location label under the map.
- Home: "why us" headline is now short and balanced: نصمم. ننفذ. نشرف. ونسلّم بجودة عالية.
- Assistant hardened and page-aware: knows the current project, strict scope and refusal for off-topic, injection rules, 500-char input cap, output sanitizing (no links, HTML, key or prompt leaks), short answers.

## v24.8 (2026-11-30)
- AI site assistant: chat widget on home, project and careers pages (Arabic/English, brand style). Answers only from the site's own data (services, projects, branches, contact, open jobs) and hands off to WhatsApp or the inquiry form when it does not know.
- Server-side proxy (POST /api/assistant): the API key never reaches the browser; per-IP rate limit (20 per 10 min) and a global hourly cap; models are tried in order, so a failing model falls through to the next; if all fail the visitor gets a friendly message with the WhatsApp option.
- Admin: AI assistant settings (enable, base URL, model order, key) in the Direct Email tab. The widget stays hidden until configured.
- Auto model discovery: when no models are set, the server reads the gateway /models list and picks the strongest OpenAI and Qwen models (interleaved) as the fallback chain.
- Prompt kept small (about 13k chars) so free gateway tiers do not hit token-per-minute 429s.
- Config can also come from environment variables AI_BASE_URL, AI_API_KEY, AI_MODELS, AI_ENABLED (they survive redeploys).

## v24.7 (2026-11-30)
- Admin: new Quick Add for projects. Add several projects at once with photo, name, location and category, then refine each one from the edit button.
- Admin: the built-in Google Drive Apps Script template now checks a shared secret, so only the site can post to it.

## v24.6 (2026-11-30)
- Performance: preconnect to the map tile server on home and project pages.
- Consistency: all pages now share one asset version (?v=24.6); careers and admin were stuck on older versions and could serve stale CSS/JS.
- Accessibility: project lightbox controls (close/previous/next) now have Arabic or English labels matching the page language.
- Admin security review: verified strong password hashing (scrypt), signed sessions, CSRF protection, login rate limiting, secure cookies. No changes needed.

## v24.5 (2026-11-30)
- Accessibility: descriptive alt text for logo, founder photo, project gallery and prev/next images.
- Keyboard: project modal and gallery lightboxes move focus to the close button on open and return focus to the trigger on close (home + project pages).

## v24.4 (2026-11-30)
- SEO: Organization (GeneralContractor) structured data with real address, phone, email and social links.
- Branded 404 page (AR/EN) with links home, projects, careers.
- Accessibility: skip-to-content link, visible keyboard focus ring, reduced-motion support.

## v24.3 (2026-11-30)
- Each project now has its own detail page (/project/<id>): hero, key facts, full description, scope, photo gallery with lightbox, map, CTA, prev/next.
- Project cards open the detail page. Admin project editor gets optional Year, Area, Status, Client fields.

## v24.2 (2026-11-30)
- Job type per job (full time, part time, remote, internship, contract...) editable in admin, shown on the careers page.
- New admin section to add, edit, close and delete job openings (AR/EN).
- Applicant CV is now attached to the notification email (Resend) and saved to Drive when Drive sync is enabled.
- Inquiry attachments are also attached to the notification email.
- Projects now have a Country field (Egypt default), editable in admin, with a public country filter that appears automatically when projects exist in more than one country.

## v24.1 (2026-11-30)
- Careers portal at /careers: job search and filters, application form with CV upload, admin applications tab with status, CV download, export.
- Seed roles: Site Manager, Site Engineer, Technical Office Engineer, IT Engineer, Quantity Surveyor, Office Boy.
- Resend mail provider configured.

## v24.0
- Hook card with project photo header, crimson gradient.

## v23.9
- Visitor hook card rebuilt in brand palette.

## v23.8
- Visitor hook card and server-side visitor counter.


---
## Archive: notes from v22

# التغييرات في نسخة v22

## 1) الأمان
- **كلمة مرور الإدارة الافتراضية اتشالت من الكود.** الكود كان فيه `LifeBuilding@2026!` ككلمة مرور افتراضية، وأي حد يشوف الكود يقدر يدخل `/admin`. دلوقتي لو مفيش `ADMIN_PASSWORD` بيتولّد رقم عشوائي ويظهر مرة واحدة في اللوج، والسيرفر بيحذّر في اللوج لو الحساب لسه على كلمة المرور القديمة.
- **مفتاح توقيع الجلسات** بقى من `SESSION_SECRET` أو ملف سرّي عشوائي بدل ما يتكوّن من قيم موجودة في الكود.
- **تسجيل الخروج بيلغي الجلسة فعلاً.** قبل كده التوكن الموقّع كان يفضل صالح لحد 7 أيام حتى بعد الخروج.
- **منع تحميل ملفات المشروع من المتصفح:** `server.js`, `package.json`, `data/*`, `README.md`, `Dockerfile`, `render.yaml` كلها بترجع 404. قبل كده القائمة السوداء كانت بالمسار الخام، فأي مسار ملتوي كان ممكن يعدّي.
- **تقليل حجم الطلب الزائد:** بدل ما السيرفر كان يقطع الاتصال قبل ما يرد، بقى يرد 413 بشكل صحيح.
- **حقول إضافية:** `HSTS` على HTTPS، `object-src 'none'` في CSP، و`Cross-Origin-Opener-Policy`.
- **تنظيف:** قفل المحاولات، وحد أقصى لحجم المرفقات، وفحص magic-bytes للمرفقات زي ما هو.

## 2) الأداء
- **صور الموقع اتضغطت:** 4.8 ميجا → 2.1 ميجا (بدون فرق واضح في الجودة).
- **Lazy loading** لكل صور المشروعات والمعرض والخريطة + `decoding="async"`.
- **الخريطة مبقتش تتحمّل مع فتح الصفحة**، بتبدأ لما تقرب منها (توفير ~150 كيلو من JS وأكثر من 10 طلبات).
- **ضغط Brotli** للملفات النصية (app.js من ~90 كيلو إلى 25 كيلو على السلك).
- **كاش طويل** للملفات المربوطة بـ `?v=`.
- **preload** لصورة الهيرو + `defer` للسكربتات.
- النتيجة المقاسة: طلبات الصفحة 41 → 11، الحجم 1416 كيلو → 683 كيلو، وقت التحميل 577ms → 316ms.

## 3) الأخطاء اللي اتصلحت
- **أقسام كانت تظهر فاضية:** أنيميشن الظهور كان بيعتمد على IntersectionObserver لوحده؛ لو ما اشتغلش (تمرير سريع، متصفح قديم، زحف محركات البحث) الأقسام تفضل مخفية. اتضاف مسار احتياطي على التمرير + كشف كامل بعد 2.5 ثانية + `<noscript>`.
- **بطاقة المؤسس كانت بتتقص على الموبايل** (اسم/صفة المؤسس كانوا مقطوعين). اتعملت إعادة ترتيب للبطاقة على الشاشات الصغيرة.
- **robots.txt وsitemap.xml** كانوا بيشاوروا على `lifebuilding.com` وهو مش الدومين الفعلي. بقوا بيتولّدوا تلقائياً بنفس الدومين اللي الموقع شغال عليه، و`/admin` و`/api` مستثنيين من الأرشفة.
- **canonical + og:url** بقوا بيتظبطوا على الدومين الحقيقي.
- **اختيار اللغة** بقى محفوظ (localStorage) بدل ما يرجع عربي كل مرة.
- **روابط `#cDriveLink`** الميتة اتشالت من كود الفورم.

## 4) التصميم
- كروت إحصائيات الهيرو بقت كروت زجاجية منفصلة بدل خط أرقام مقطوع.
- تدرّج أوضح على صورة الهيرو لقراءة أفضل للنص.
- إيقاع مسافات موحّد بين الأقسام (96/76/60px حسب الشاشة)، وعناوين متوازنة.
- كروت الخدمات والقطاعات والفروع: زوايا وحواف وظلال موحّدة + خط أكسنت رفيع عند المرور.
- شريط تنقّل بخط سفلي متحرك، وأزرار بظل ناعم.
- حقول الفورم بحالة تركيز واضحة، وشريط تبويبات أوضح.
- مسافة تمرير تحت الهيدر الثابت عشان العناوين ما تتخبّاش تحته.
- الفوتر بفاصل أوضح ومقاسات أنسب.

## 5) الملفات
- `README.md` فيه طريقة التشغيل والنشر ومتغيرات البيئة وتحذير تخزين البيانات.
- `data/` فيه بيانات الموقع الحالية (المحتوى + رسالة واحدة). لو هتنشر على Render، اقرأ تحذير التخزين في README.


---
## Archive: notes from v23

# تحديثات النسخة v23 — لايف بيلدنج

هذه النسخة مبنية على ملاحظاتك الأخيرة. كل التغييرات تحت، مفيش أي تغيير في المحتوى أو الأرقام أو بيانات العملاء.

## 1) الموبايل بقى أسهل وأوضح
- الهيدر ثابت ومضغوط: منيو + تبديل اللغة + الشعار في صف واحد من غير زحمة.
- الواجهة (Hero): العنوان والمقدمة والزرارين والكروت الأربعة بمقاسات مريحة للإصبع، والأرقام بقت 2×2 بدل صف طويل.
- الخدمات والقطاعات: كل خدمة بقت كارت أفقي مضغوط (أيقونة + اسم + سطر وصف) بدل شبكة عريضة، وبقت أسرع في التصفح.
- المشروعات: الكارت بقى بمقاس متناسق، والصور مش بتتقص. بضغطة على الكارت بيفتح تفاصيل المشروع + زر «الموقع» اللي بينقلك للخريطة. شرايط الصور (dots) بقت بعيدة عن النص فمفيش أي تداخل.
- المعرض (من قلب الموقع): صفين على الموبايل بدل صورة واحدة عريضة، وبيتحمل أسرع.
- الفوتر فيه مساحة زيادة تحت عشان زرار الواتساب العائم ميقفلش أي نص.

## 2) الأيقونات بقت Lucide وبدون نص جانبها
- كل الأزرار الأيقونية بقت أيقونة لوحدها مع تلميح (tooltip) واسم للقارئ الصوتي: تبديل اللغة، زر «الموقع» جوه كروت الفروع، وأزرار لوحة التحكم (تبديل اللغة، تحديث الرسائل، حذف صورة).
- زرار «نسخ» اتشال خالص من الموقع ومن مكتبة الصور في لوحة التحكم، زي ما طلبت.
- كل الأيقونات من مجموعة Lucide الموحّدة، بنفس السماكة والمقاس.

## 3) قسم الخريطة اتظبط على الموبايل
- الترتيب بقى: فلتر (الكل / المشروعات / الفروع) ← الخريطة ← كروت المواقع، بدل ما كان الكروت بتدفع الخريطة لتحت.
- الخريطة بارتفاع مناسب (330 بكسل) وبتبدأ مظبوطة على مصر من أول لحظة، مش على العالم كله.
- كروت المواقع بقت شريط أفقي بتسحبه بالإصبع، وكل كارت نصين كلام بحد أقصى فمفيش قص أو تشويه.
- لما تختار موقع، الخريطة بتطير عليه، والماركر بيبان، وكارت التفاصيل بيتحرك لوحده لحد ما يظهر في الشاشة.
- الماركرات كانت مش بتظهر في بعض الحالات — اتصلحت، وبقت ظاهرة على الخريطة دايمًا.
- ألوان الخريطة بقت أوضح (شوارع وأسماء مقروءة) مع نفس الطابع الهادئ.

## 4) التواصل والفروع
- كارت التواصل بقى منظم: أيقونة القناة + العنوان + الأرقام كأزرار واضحة (اتصال / واتساب).
- على الموبايل الرقم نفسه بيتصل، وجانبه أيقونة واتساب بس، من غير أيقونات مكررة.
- كروت الفروع: اسم الفرع والعنوان والهاتف، وزر أيقونة للانتقال للخريطة.

## 5) لوحة التحكم (Admin) — تصميم أنعم وأوضح
- القائمة الجانبية اتقسمت لمجموعتين واضحتين: «المحتوى» و«الإعدادات»، مع تظليل واضح للصفحة المفتوحة.
- كل الصفحات بنفس الشكل: عنوان القسم بخط أحمر رفيع، فواصل هادية، كروت بظل خفيف، وحركة ناعمة عند المرور بالماوس.
- كروت الأرقام (KPI) بقت أوضح وأسرع في القراءة، والأرقام بخط ثابت العرض.
- الحقول والأزرار بقت بمقاس واحد وحدود ناعمة، وبتوضح لما تكون مختار الحقل (focus ring).
- الموبايل: الشريط العلوي مضغوط، زر «حفظ ونشر» بياخد عرض الصف عشان يبقى سهل، القائمة الجانبية drawer بتتسحب وبتسكر لوحدها، وفيها سكرول لو المحتوى طويل، وشريط تنقل سفلي سريع.
- مكتبة الصور: كروت أنضف، وزر الحذف أيقونة لوحده (مفيش نص، ومفيش زرار نسخ).
- رسائل العملاء: المسافات الزايدة في نص الرسالة اتشالت، فالكارت بقى مضغوط ومقروء.

## 6) الأداء والملفات
- تحديث أرقام النسخة (?v=23) على ملفات CSS/JS عشان المتصفح يجيب النسخة الجديدة فورًا.
- صور الموقع مضغوطة (من 4.8 ميجا لـ 2.1 ميجا تقريبًا)، والصور بتتحمل lazily.
- مفيش أخطاء في الكونسول على الموبايل ولا الديسكتوب ولا لوحة التحكم (اتأكدت بسكرين شوت لكل صفحة).

## الملفات
- `LIFE BUILDING/` — كود الموقع كامل (server.js + admin + assets + data).
- `CHANGES-v22.md` و`README.md` — من النسخة السابقة، وفيها طريقة التشغيل والمتغيرات.

## محتاج قرارك (زي ما هي)
1. كلمة سر الأدمن لسه الافتراضية `LifeBuilding@2026!` — تتغير من `/admin` → مكتبة الصور والأمان.
2. على استضافة Render المجانية، أي إعادة تشغيل أو نشر بتمسح `data/` و`assets/images/uploads` (يعني الرسائل والصور المرفوعة). الحل المجاني: `INQUIRY_WEBHOOK_URL` أو Google Sheet.
3. إشعارات البريد مقفولة (`mail-config.json` → `enabled:false`) لحد ما تحط بيانات SMTP.
