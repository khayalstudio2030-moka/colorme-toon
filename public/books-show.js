// «شوف الكتب على الطبيعة»: صفحات حقيقية من كل نوع كتاب + زرار يختار النوع في الفورم
(() => {
  const BOOKS = [
    { k: 'pencil', label: '✏️ أمسك القلم', type: 'pencil', desc: '10 صفحات للأطفال اللي لسه بتتعلم تمسك القلم (3–4 سنين). في كل صفحة 5 تمارين تتبّع من نفس النوع، من الخطوط المستقيمة للموج والدوايير والحلزونات. وعلى الغلاف رسمة كارتون لطفلك.' },
    { k: 'habits', label: '⭐ العادات الحلوة', type: 'habits', desc: '10 صفحات، وطفلك بيعمل في كل صفحة عادة حلوة: يغسل سنانه، ينام بدري، يقفل الموبايل ويلعب… وتحت كل صفحة في الـ PDF جملة باسمه.' },
    { k: 'ar', label: '🔤 حروف عربي', type: 'letters', set: 'ar', desc: '28 صفحة من أ لـ ي. طفلك مع حاجة بتبدأ بكل حرف (أ – أرنب)، والحرف والكلمة مفرّغين عشان يلوّنهم.' },
    { k: 'en', label: '🔠 ABC إنجليزي', type: 'letters', set: 'en', desc: '26 صفحة من A لـ Z. طفلك مع Apple وBall وLion وZebra… والحرف والكلمة مفرّغين للتلوين.' },
    { k: 'nums_ar', label: '🔢 تأسيس أرقام عربي', type: 'nums_ar', desc: 'الأرقام من ١ لـ ٢٠، وكل رقم في صفحتين: عدّ الصور واكتب الرقم، تتبّع الرقم بالقلم على النقط، لوّن، ودوّر على الرقم الصح. والغلاف برسمة كارتون لطفلك.' },
    { k: 'nums_en', label: '🔢 تأسيس أرقام إنجليزي', type: 'nums_en', desc: 'الأرقام من 1 لـ 20 بالإنجليزي، وكل رقم في صفحتين: عدّ الصور واكتب الرقم، تتبّع الرقم بالقلم على النقط، لوّن، ودوّر على الرقم الصح. والغلاف برسمة كارتون لطفلك.' },
    { k: 'lett_ar', label: '🔤 تأسيس حروف عربي', type: 'lett_ar', desc: 'الحروف من أ لـ ي، وكل حرف في صفحتين: تتبّع الحرف على النقط، لوّن، دوّر على الحرف، وصّل الحرف بالصورة. والغلاف برسمة كارتون لطفلك.' },
    { k: 'lett_en', label: '🔠 تأسيس حروف إنجليزي', type: 'lett_en', desc: 'الحروف من A لـ Z بالإنجليزي، وكل حرف في صفحتين: تتبّع الكابيتال والسمول، لوّن، دوّر على الحرف، ووصّل الحرف بالصورة. والغلاف برسمة كارتون لطفلك.' },
  ];
  const $ = (id) => document.getElementById(id);
  const tabs = $('bkTabs'), strip = $('bkStrip');
  if (!tabs || !strip) return;
  let cur = BOOKS[0], imgs = [], idx = 0;

  function show(b) {
    cur = b;
    tabs.querySelectorAll('button').forEach((t) => t.classList.toggle('on', t.dataset.k === b.k));
    imgs = [`/img/books/${b.k}/cover.webp`, ...[1, 2, 3, 4, 5, 6].map((n) => `/img/books/${b.k}/p${n}.webp`)];
    strip.innerHTML = imgs.map((src, i) =>
      `<button type="button" class="bk-item${i ? '' : ' bk-cover'}" data-i="${i}"><img src="${src}" alt="${i ? 'صفحة من الكتاب' : 'الغلاف الملوّن'}" loading="lazy" />${i ? '' : '<span>الغلاف الملوّن 🎨</span>'}</button>`
    ).join('');
    strip.scrollLeft = 0;
    $('bkDesc').textContent = b.desc;
    if (window.track) window.track('books_tab_' + b.k, {}, true);
  }
  BOOKS.forEach((b) => {
    const t = document.createElement('button');
    t.type = 'button'; t.className = 'chip'; t.dataset.k = b.k; t.textContent = b.label;
    t.onclick = () => show(b);
    tabs.appendChild(t);
  });
  show(BOOKS[0]);

  // تكبير الصور
  const lb = $('bkLb'), lbImg = $('bkLbImg');
  const open = (i) => { idx = (i + imgs.length) % imgs.length; lbImg.src = imgs[idx]; lb.hidden = false; };
  strip.addEventListener('click', (e) => { const it = e.target.closest('.bk-item'); if (it) open(Number(it.dataset.i)); });
  lb.querySelector('.lb-x').onclick = () => (lb.hidden = true);
  lb.querySelector('.lb-prev').onclick = (e) => { e.stopPropagation(); open(idx - 1); };
  lb.querySelector('.lb-next').onclick = (e) => { e.stopPropagation(); open(idx + 1); };
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.hidden = true; });
  document.addEventListener('keydown', (e) => { if (lb.hidden) return; if (e.key === 'Escape') lb.hidden = true; if (e.key === 'ArrowLeft') open(idx + 1); if (e.key === 'ArrowRight') open(idx - 1); });

  // «اعمل الكتاب ده»: يختار النوع في الفورم وينزل عليه
  $('bkCta').onclick = (e) => {
    e.preventDefault();
    const r = document.querySelector(`input[name=bookType][value="${cur.type}"]`);
    if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    if (cur.set) { const s = document.querySelector(`input[name=lettersSet][value="${cur.set}"]`); if (s) s.checked = true; }
    if (window.track) window.track('order_cta');
    document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
  };
})();
