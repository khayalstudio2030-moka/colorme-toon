// بيعمل كتاب التلوين PDF: غلاف (صفحة ملوّنة + اسم الطفل + اللوجو) وبعده الصفحات، كل صفحة على A4
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const FONTS = path.join(__dirname, '..', 'assets', 'fonts');
const LOGO = path.join(__dirname, '..', 'public', 'img', 'logo.png');
const A4 = { w: 595.28, h: 841.89 };
const INK = '#141414', ORANGE = '#ff8a3d', BLUE = '#45b8e8', PAPER = '#fffdf7';
// بنستخدم خصائص الخط عشان العربي يتوصل ويتكتب من اليمين للشمال صح
const AR = { features: ['rlig', 'liga', 'init', 'medi', 'fina', 'isol', 'calt'] };
const STATIC = ['pencil', 'nums_ar', 'nums_en', 'lett_ar', 'lett_en'];
const isEn = (t) => t === 'nums_en' || t === 'lett_en';
const hasLatin = (s) => /[A-Za-z]/.test(s);

function fitImage(doc, file, x, y, w, h) {
  const img = doc.openImage(file);
  const s = Math.min(w / img.width, h / img.height);
  const iw = img.width * s, ih = img.height * s;
  doc.image(img, x + (w - iw) / 2, y + (h - ih) / 2, { width: iw, height: ih });
  return { x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih };
}

function cover(doc, order, coverPath, firstPage, title = 'كتاب تلوين') {
  doc.rect(0, 0, A4.w, A4.h).fill(PAPER);
  // شريط مخطط فوق وتحت زي ستايل الموقع
  for (let i = -40; i < A4.w + 40; i += 14) {
    doc.save().polygon([i, 0], [i + 7, 0], [i - 3, 14], [i - 10, 14]).fill(ORANGE).restore();
    doc.save().polygon([i, A4.h - 14], [i + 7, A4.h - 14], [i - 3, A4.h], [i - 10, A4.h]).fill(BLUE).restore();
  }
  // اللوجو
  if (fs.existsSync(LOGO)) doc.image(LOGO, A4.w / 2 - 34, 34, { width: 68 });
  // العنوان
  doc.fillColor(INK).font(hasLatin(title) ? 'lat-b' : 'ar-b').fontSize(30).text(title, 40, 112, { width: A4.w - 80, align: 'center', ...(hasLatin(title) ? {} : AR) });
  const name = (isEn(order.bookType) && order.childNameEn) || order.childName || '';
  doc.fillColor(ORANGE).font(hasLatin(name) ? 'lat-b' : 'ar-b').fontSize(name.length > 14 ? 40 : 54)
    .text(name, 40, 150, { width: A4.w - 80, align: 'center', ...(hasLatin(name) ? {} : AR) });

  // الصورة الملوّنة في إطار بظل
  const box = { x: 78, y: 250, w: A4.w - 156, h: 510 };
  const pic = coverPath || firstPage;
  if (pic) {
    const img = doc.openImage(pic);
    const s = Math.min(box.w / img.width, box.h / img.height);
    const w = img.width * s, h = img.height * s, x = (A4.w - w) / 2, y = box.y + (box.h - h) / 2;
    doc.save().roundedRect(x + 8, y + 8, w, h, 16).fill(INK).restore();
    doc.save().roundedRect(x, y, w, h, 16).fill('#ffffff').restore();
    doc.save().roundedRect(x, y, w, h, 16).clip();
    doc.image(img, x, y, { width: w, height: h });
    doc.restore();
    doc.save().roundedRect(x, y, w, h, 16).lineWidth(4).stroke(INK).restore();
  }
  if (isEn(order.bookType)) doc.fillColor(INK).font('lat-b').fontSize(13).text('Made with love just for you', 40, 778, { width: A4.w - 80, align: 'center' });
  else doc.fillColor(INK).font('ar').fontSize(13).text('اتعمل بحب مخصوص علشانك', 40, 778, { width: A4.w - 80, align: 'center', ...AR });
  doc.fillColor('#6b6680').font('lat-b').fontSize(11).text('colormetoon.com', 40, 800, { width: A4.w - 80, align: 'center' });
}

// كلام مفرّغ (حدود بس) عشان الطفل يلوّنه
function outlined(doc, str, y, size, latin) {
  doc.save().lineWidth(size > 80 ? 3 : 2).strokeColor(INK).font(latin ? 'lat-b' : 'ar-b').fontSize(size)
    .text(str, 30, y, { width: A4.w - 60, align: 'center', fill: false, stroke: true, ...(latin ? {} : AR) }).restore();
}

// صفحة فيها كلام: الحروف/الأرقام (حرف كبير فوق + الكلمة تحت) أو العادات (جملة تحت)
function captionPage(doc, file, cap) {
  if (cap.big) {
    const latin = cap.latin || /^[0-9A-Za-z]+$/.test(cap.big);
    outlined(doc, cap.big, latin ? 34 : 6, latin ? 120 : 130, latin);
    try { fitImage(doc, file, 40, 190, A4.w - 80, A4.h - 320); } catch (e) { console.error('[book]', e.message); }
    outlined(doc, cap.word, A4.h - 118, 50, !!cap.latin);
    return;
  }
  try { fitImage(doc, file, 28, 24, A4.w - 56, A4.h - 150); } catch (e) { console.error('[book]', e.message); }
  const line = cap.line || '';
  doc.save().roundedRect(40, A4.h - 112, A4.w - 80, 78, 22).lineWidth(3).stroke(INK).restore();
  doc.fillColor(INK).font(hasLatin(line) ? 'lat-b' : 'ar-b').fontSize(line.length > 30 ? 22 : 26)
    .text(line, 56, A4.h - 92, { width: A4.w - 112, align: 'center', ...(hasLatin(line) ? {} : AR) });
}

// الصفحة الأخيرة في «أمسك القلم»: شهادة باسم الطفل
function certificate(doc, order) {
  doc.rect(0, 0, A4.w, A4.h).fill(PAPER);
  doc.save().roundedRect(26, 26, A4.w - 52, A4.h - 52, 26).lineWidth(4).dash(2, { space: 10 }).strokeColor(ORANGE).stroke().restore();
  if (fs.existsSync(LOGO)) doc.image(LOGO, A4.w / 2 - 34, 64, { width: 68 });
  doc.fillColor(INK).font('ar-b').fontSize(46).text('برافو', 40, 170, { width: A4.w - 80, align: 'center', ...AR });
  const name = order.childName || '';
  doc.fillColor(ORANGE).font(hasLatin(name) ? 'lat-b' : 'ar-b').fontSize(name.length > 14 ? 44 : 64)
    .text(name, 40, 250, { width: A4.w - 80, align: 'center', ...(hasLatin(name) ? {} : AR) });
  const girl = order.childGender === 'girl';
  doc.fillColor(INK).font('ar-b').fontSize(34).text(girl ? 'بقت بتعرف تمسك القلم' : 'بقى بيعرف يمسك القلم', 40, 360, { width: A4.w - 80, align: 'center', ...AR });
  // خمس نجوم
  for (let i = 0; i < 5; i++) {
    const cx = A4.w / 2 + (2 - i) * 82, cy = 500, pts = [];
    for (let j = 0; j < 10; j++) { const r = j % 2 === 0 ? 34 : 14, a = -Math.PI / 2 + (j * Math.PI) / 5; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    doc.save().polygon(...pts).lineWidth(4).fillAndStroke('#FFD23F', INK).restore();
  }
  doc.fillColor(INK).font('ar').fontSize(22).text('كل خط اتتبّع كان خطوة في الطريق للكتابة', 60, 590, { width: A4.w - 120, align: 'center', ...AR });
  doc.fillColor(INK).font('ar').fontSize(22).text('كمّلوا التدريب، وبعد كده هنبدأ الحروف', 60, 632, { width: A4.w - 120, align: 'center', ...AR });
  doc.save().roundedRect(130, 730, A4.w - 260, 4, 2).fill(ORANGE).restore();
  doc.fillColor('#6b6680').font('lat-b').fontSize(12).text('colormetoon.com', 40, 760, { width: A4.w - 80, align: 'center' });
}

// شهادة «تأسيس أرقام»: عربي (حسب ولد/بنت) أو إنجليزي
function numsCertificate(doc, order) {
  doc.rect(0, 0, A4.w, A4.h).fill(PAPER);
  doc.save().roundedRect(26, 26, A4.w - 52, A4.h - 52, 26).lineWidth(4).dash(2, { space: 10 }).strokeColor(ORANGE).stroke().restore();
  if (fs.existsSync(LOGO)) doc.image(LOGO, A4.w / 2 - 34, 64, { width: 68 });
  const lett = order.bookType === 'lett_ar' || order.bookType === 'lett_en';
  const en = isEn(order.bookType);
  const name = (en && order.childNameEn) || order.childName || '';
  const girl = order.childGender === 'girl';
  if (en) doc.fillColor(INK).font('lat-b').fontSize(46).text('Well done!', 40, 175, { width: A4.w - 80, align: 'center' });
  else doc.fillColor(INK).font('ar-b').fontSize(46).text(lett ? 'شهادة تميّز' : 'برافو', 40, 170, { width: A4.w - 80, align: 'center', ...AR });
  doc.fillColor(ORANGE).font(hasLatin(name) ? 'lat-b' : 'ar-b').fontSize(name.length > 14 ? 44 : 64)
    .text(name, 40, 250, { width: A4.w - 80, align: 'center', ...(hasLatin(name) ? {} : AR) });
  const enLine = lett ? 'now knows all the ABC letters' : 'now counts and writes the numbers 1 to 20';
  const arLine = lett ? (girl ? 'بقت بتعرف حروف اللغة العربية كلها' : 'بقى بيعرف حروف اللغة العربية كلها') : (girl ? 'بقت بتعدّ وبتكتب لحد عشرين' : 'بقى بيعدّ وبيكتب لحد عشرين');
  if (en) doc.fillColor(INK).font('lat-b').fontSize(26).text(enLine, 60, 360, { width: A4.w - 120, align: 'center' });
  else doc.fillColor(INK).font('ar-b').fontSize(lett ? 22 : 28).text(arLine, 50, 365, { width: A4.w - 100, align: 'center', ...AR });
  for (let i = 0; i < 5; i++) {
    const cx = A4.w / 2 + (2 - i) * 82, cy = 500, pts = [];
    for (let j = 0; j < 10; j++) { const r = j % 2 === 0 ? 34 : 14, a = -Math.PI / 2 + (j * Math.PI) / 5; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    doc.save().polygon(...pts).lineWidth(4).fillAndStroke('#FFD23F', INK).restore();
  }
  doc.save().roundedRect(130, 730, A4.w - 260, 4, 2).fill(ORANGE).restore();
  doc.fillColor('#6b6680').font('lat-b').fontSize(12).text('colormetoon.com', 40, 760, { width: A4.w - 80, align: 'center' });
}

// بيرجّع Buffer
function buildBook({ order, pages, coverPath, title, captions }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 0, autoFirstPage: false, info: { Title: `ColorMe Toon — ${order.childName || ''}`, Author: 'ColorMe Toon' } });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.registerFont('ar-b', path.join(FONTS, 'baloo-bhaijaan-2-arabic-800-normal.woff'));
    doc.registerFont('ar', path.join(FONTS, 'baloo-bhaijaan-2-arabic-500-normal.woff'));
    doc.registerFont('lat-b', 'Helvetica-Bold'); // الخط اللاتيني من Baloo بيتلخبط مع العربي لأن ليهم نفس الاسم جوه

    doc.addPage();
    const coverTitle = order.bookType === 'nums_ar' ? 'كتاب أنشطة الأرقام' : order.bookType === 'nums_en' ? 'My Numbers Activity Book' : order.bookType === 'lett_ar' ? 'كتاب أنشطة الحروف العربية' : order.bookType === 'lett_en' ? 'My ABC Activity Book' : (title || 'كتاب تلوين');
    cover(doc, order, coverPath, pages[0], coverTitle);
    pages.forEach((p, i) => {
      doc.addPage();
      const cap = captions && captions[i];
      if (cap) return captionPage(doc, p, cap);
      const m = STATIC.includes(order.bookType) ? 0 : 28; // صفحات أمسك القلم بحدودها بتملا الصفحة
      try { fitImage(doc, p, m, m, A4.w - 2 * m, A4.h - 2 * m); } catch (e) { console.error('[book] صفحة مش مدعومة', p, e.message); }
    });
    if (order.bookType === 'pencil') { doc.addPage(); certificate(doc, order); }
    if (['nums_ar', 'nums_en', 'lett_ar', 'lett_en'].includes(order.bookType)) { doc.addPage(); numsCertificate(doc, order); }
    doc.end();
  });
}

module.exports = { buildBook };
