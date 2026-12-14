// غلاف الكتاب: بناخد صفحة من صفحات الطفل ونلوّنها كأن طفل لوّنها بإيده (Nano Banana)
// محتاج GEMINI_API_KEY في Railway. لو مش موجود، الـ PDF بيتعمل بغلاف من غير ألوان.
const { generateImage, imagePart, enabled } = require('./gemini');

function prompt(order) {
  const who = order.childGender === 'girl' ? 'girl' : order.childGender === 'boy' ? 'boy' : 'child';
  return [
    'Color the first image (a black-and-white coloring book page) as if a 6-year-old child colored it by hand with wax crayons and felt markers.',
    'Bright cheerful colors, clearly visible crayon strokes and waxy texture, coloring that goes slightly outside the lines in a few places,',
    'uneven fills with small white gaps, a little scribbly shading, on slightly textured white paper.',
    'Keep the drawing, composition and every black outline exactly the same as the first image.',
    order.photoAvailable
      ? `Use the second image only as a reference for the ${who}'s real colors (hair, skin, eyes and clothes).`
      : '',
    'Make it look charming and handmade, not digital. No text, no letters, no numbers.',
  ].filter(Boolean).join(' ');
}

// بيرجّع { buf, ext } أو بيرمي خطأ
async function colorPage({ pagePath, photoPath, order }) {
  const parts = [{ text: prompt({ ...order, photoAvailable: !!photoPath }) }, imagePart(pagePath)];
  if (photoPath) parts.push(imagePart(photoPath));
  return generateImage(parts);
}

// غلاف «أمسك القلم»: رسمة كارتون واحدة للطفل وهو ماسك قلم كبير (صورة واحدة بس)
function pencilPrompt(order) {
  const who = order.childGender === 'girl' ? 'girl' : order.childGender === 'boy' ? 'boy' : 'child';
  return [
    `A cute cartoon ${who} who looks like the child in the reference photo (same hairstyle, face, features, skin tone, hair color and eye color),`,
    'smiling happily and holding a big colorful pencil, drawing a wavy line in the air.',
    'Bright cheerful children\'s book illustration, bold clean outlines, flat vivid colors, full body, centered, on a plain soft cream background (#FFF4EC).',
    'Leave empty space at the top and the bottom of the picture. No text, no letters, no numbers.',
  ].join(' ');
}
async function pencilCover({ photoPath, order }) {
  if (!photoPath) throw new Error('صورة الطفل مش موجودة');
  return generateImage([{ text: pencilPrompt(order) }, imagePart(photoPath)]);
}

// غلاف «تأسيس أرقام»: رسمة كارتون للطفل بيعدّ على صوابعه ومعاه كور ملوّنة (من غير أي كتابة)
function numsPrompt(order) {
  const who = order.childGender === 'girl' ? 'girl' : order.childGender === 'boy' ? 'boy' : 'child';
  return [
    `A cute cartoon ${who} who looks like the child in the reference photo (same hairstyle, face, features, skin tone, hair color and eye color),`,
    'smiling happily and counting on the fingers of one hand, with a few colorful balls and balloons floating around.',
    'Bright cheerful children\'s book illustration, bold clean outlines, flat vivid colors, full body, centered, on a plain soft cream background (#FFF4EC).',
    'Leave empty space at the top and the bottom of the picture. No text, no letters, no numbers.',
  ].join(' ');
}
async function numsCover({ photoPath, order }) {
  if (!photoPath) throw new Error('صورة الطفل مش موجودة');
  return generateImage([{ text: numsPrompt(order) }, imagePart(photoPath)]);
}

// غلاف «تأسيس حروف»: رسمة كارتون للطفل ماسك مكعبات حروف ملوّنة (من غير أي كتابة)
function lettPrompt(order) {
  const who = order.childGender === 'girl' ? 'girl' : order.childGender === 'boy' ? 'boy' : 'child';
  return [
    `A cute cartoon ${who} who looks like the child in the reference photo (same hairstyle, face, features, skin tone, hair color and eye color),`,
    'smiling happily and holding a few colorful plain wooden toy blocks and a big pencil, with a few stars and colorful balloons floating around.',
    'Bright cheerful children\'s book illustration, bold clean outlines, flat vivid colors, full body, centered, on a plain soft cream background (#FFF4EC).',
    'Leave empty space at the top and the bottom of the picture. The blocks must be blank: no text, no letters, no numbers anywhere.',
  ].join(' ');
}
async function lettCover({ photoPath, order }) {
  if (!photoPath) throw new Error('صورة الطفل مش موجودة');
  return generateImage([{ text: lettPrompt(order) }, imagePart(photoPath)]);
}

module.exports = { colorPage, pencilCover, numsCover, lettCover, enabled };
