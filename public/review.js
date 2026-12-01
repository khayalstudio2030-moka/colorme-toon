(() => {
  const box = document.getElementById('box');
  const qs = new URLSearchParams(location.search);
  const id = qs.get('id'), t = qs.get('t');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const OPTS = {
    likeness: ['أوي', 'شوية', 'مش شبهه'],
    enjoyed: ['آه جداً', 'لسه', 'مش أوي'],
    recommend: ['آه', 'يمكن', 'لأ'],
  };
  const st = { rating: 0, likeness: null, enjoyed: null, recommend: null, favPage: null };

  if (!id || !t) { box.innerHTML = '<div class="big">🤔</div><h2>اللينك ناقص</h2><p class="hint">افتح اللينك اللي وصلك في الرسالة زي ما هو.</p>'; return; }

  fetch(`/api/orders/${encodeURIComponent(id)}?t=${encodeURIComponent(t)}`)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then(render)
    .catch(() => { box.innerHTML = '<div class="big">🤔</div><h2>مش لاقيين الطلب ده</h2><p class="hint">اتأكد إنك فاتح اللينك الصح.</p>'; });

  function render(o) {
    const name = esc(o.childName);
    if (o.status !== 'ready') {
      box.innerHTML = `<div class="big">🎨</div><h2>كتاب ${name} لسه بيتجهز</h2><p class="hint">التقييم بيتفتح أول ما الكتاب يجهز.</p><a class="btn" href="/order.html?id=${encodeURIComponent(id)}&t=${encodeURIComponent(t)}">صفحة الطلب</a>`;
      return;
    }
    const prev = o.review;
    if (prev) Object.assign(st, { rating: prev.rating, likeness: prev.likeness, enjoyed: prev.enjoyed, recommend: prev.recommend, favPage: prev.favPage });
    const thumbs = (o.coverUrl ? [[0, o.coverUrl, 'الغلاف']] : []).concat(o.images.map((u, i) => [i + 1, u, `صفحة ${i + 1}`]));
    const opts = (k) => `<div class="opts" data-k="${k}">${OPTS[k].map((v) => `<button type="button" class="chip${st[k] === v ? ' on' : ''}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>`;
    box.classList.add('rv');
    box.innerHTML = `<div class="big">💛</div><h2>رأيك في كتاب ${name}</h2>
      <p class="intro">شكراً إنك وثقتي فينا! دقيقة واحدة وكام سؤال بسيط${prev ? '<br><b>إنتي قيّمتي قبل كده، وممكن تعدّلي تقييمك من هنا.</b>' : ''}</p>
      <div class="q" id="q-rating"><b>1. قيّم الكتاب كله <i>*</i></b>
        <div class="stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}" aria-label="${n} نجوم">⭐</button>`).join('')}</div></div>
      <div class="q" id="q-likeness"><b>2. الرسومات كانت شبه ${name} قد إيه؟ <i>*</i></b>${opts('likeness')}</div>
      <div class="q" id="q-enjoyed"><b>3. ${name} لوّن الكتاب وانبسط بيه؟ <i>*</i></b>${opts('enjoyed')}</div>
      <div class="q"><b>4. أكتر صفحة عجبتكم؟</b>
        <div class="pages">${thumbs.map(([n, u, l]) => `<button type="button" data-p="${n}" class="${st.favPage === n ? 'on' : ''}"><img src="${u}" alt="${l}" loading="lazy">${l}</button>`).join('')}</div></div>
      <div class="q" id="q-recommend"><b>5. ترشّح ColorMe Toon لصاحبتك؟ <i>*</i></b>${opts('recommend')}</div>
      <div class="q"><b>6. عايزة تقولي رأيك وتجربتك معانا؟ <span class="hint" style="font-size:14px">(اختياري)</span></b>
        <textarea id="comment" maxlength="1000" placeholder="اكتبي اللي حابة تقوليه...">${esc(prev ? prev.comment : '')}</textarea></div>
      <div class="q"><label class="consent"><input type="checkbox" id="publish"${prev && prev.publishOk ? ' checked' : ''}/>
        <span><b style="font-family:inherit;font-size:16px;display:inline">7. موافقة إننا ننشر رأيك على صفحتنا</b><br><span class="hint">باسمك الأول بس.</span></span></label></div>
      <button type="button" class="btn send" id="send">ابعت رأيي 💛</button>
      <div class="err" id="err"></div>`;

    const stars = box.querySelectorAll('.stars button');
    const paintStars = () => stars.forEach((b) => b.classList.toggle('on', Number(b.dataset.n) <= st.rating));
    paintStars();
    stars.forEach((b) => (b.onclick = () => { st.rating = Number(b.dataset.n); paintStars(); clearMiss('rating'); }));
    box.querySelectorAll('.opts').forEach((g) => g.querySelectorAll('button').forEach((b) => (b.onclick = () => {
      st[g.dataset.k] = b.dataset.v;
      g.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      clearMiss(g.dataset.k);
    })));
    box.querySelectorAll('.pages button').forEach((b) => (b.onclick = () => {
      const n = Number(b.dataset.p);
      st.favPage = st.favPage === n ? null : n;
      box.querySelectorAll('.pages button').forEach((x) => x.classList.toggle('on', Number(x.dataset.p) === st.favPage));
    }));
    document.getElementById('send').onclick = send;
  }

  function clearMiss(k) { const q = document.getElementById('q-' + k); if (q) q.classList.remove('missing'); }

  async function send() {
    const err = document.getElementById('err');
    const missing = ['rating', 'likeness', 'enjoyed', 'recommend'].filter((k) => !st[k]);
    missing.forEach((k) => document.getElementById('q-' + k).classList.add('missing'));
    if (missing.length) {
      err.textContent = 'فاضل أسئلة عليها نجمة (*) ماتجاوبتش';
      document.getElementById('q-' + missing[0]).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const btn = document.getElementById('send');
    btn.disabled = true; btn.textContent = '⏳ بنبعت…'; err.textContent = '';
    try {
      const r = await fetch(`/api/orders/${encodeURIComponent(id)}/review?t=${encodeURIComponent(t)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...st, comment: document.getElementById('comment').value, publishOk: document.getElementById('publish').checked }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'حصلت مشكلة، جرّب تاني');
      if (window.track) window.track('review_sent', { rating: st.rating }, true);
      box.innerHTML = `<div class="done"><div class="big">🎉</div><h2>شكراً جداً على رأيك!</h2>
        <p class="hint">رأيك بيساعدنا نحسّن الكتب، وبيساعد ماميز تانيين يعرفونا 💛</p>
        <p class="hint">لو فيه صفحة محتاجة تتعدل، ابعتيلنا رسالة على فيسبوك أو إنستجرام ونعيد رسمها مجاناً.</p>
        <a class="btn" href="/">اعملي كتاب تاني 🎨</a></div>`;
    } catch (e) {
      err.textContent = e.message; btn.disabled = false; btn.textContent = 'ابعت رأيي 💛';
    }
  }
})();
