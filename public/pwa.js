// تسجيل الأبلكيشن (PWA) + زرار «نزّل التطبيق»
(() => {
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
  // متصفح فيسبوك/إنستجرام/تيك توك الداخلي مابيعرفش يثبّت التطبيق: نطلب منهم يفتحوا الموقع في المتصفح الأول
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|musical_ly|BytedanceWebview|TikTok/i.test(navigator.userAgent);
  let deferred = null;
  const btns = () => document.querySelectorAll('[data-install]');
  const show = (on) => btns().forEach((b) => (b.hidden = !on));
  function toast(html) {
    let t = document.getElementById('pwaTip');
    if (!t) {
      t = document.createElement('div');
      t.id = 'pwaTip';
      t.style.cssText = 'position:fixed;left:12px;right:12px;bottom:90px;z-index:60;background:#fff;border:3px solid #141414;border-radius:16px;padding:14px 16px;box-shadow:4px 4px 0 #141414;font-size:15px;line-height:1.7;text-align:center';
      t.onclick = () => t.remove();
      document.body.appendChild(t);
    }
    t.innerHTML = html + '<div style="font-size:12px;color:#777;margin-top:6px">(دوس هنا عشان تقفل)</div>';
  }
  // لو التطبيق متثبّت على الجهاز ده (اتفتح منه قبل كده أو اتثبّت من الزرار)، مانظهرش «نزّل التطبيق» في المتصفح تاني
  const KEY = 'cmt_app_installed';
  const mark = () => { try { localStorage.setItem(KEY, '1'); } catch {} };
  let installed = false;
  try { installed = localStorage.getItem(KEY) === '1'; } catch {}
  if (standalone) { mark(); return show(false); }
  if (installed) return show(false);
  // كروم أندرويد: يقدر يعرف لو التطبيق متثبّت فعلاً
  if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then((a) => { if (a && a.length) { mark(); show(false); } }).catch(() => {});
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; show(true); });
  addEventListener('appinstalled', () => { mark(); show(false); if (window.track) window.track('app_installed', {}, true); });
  document.addEventListener('DOMContentLoaded', () => {
    if (ios || inApp) show(true);
    btns().forEach((b) => b.addEventListener('click', async (ev) => {
      ev.preventDefault();
      if (deferred) { deferred.prompt(); await deferred.userChoice.catch(() => {}); deferred = null; show(false); return; }
      if (inApp) return toast(ios
        ? 'إنت فاتح الموقع من جوه فيسبوك أو إنستجرام. دوس <b>⋯</b> فوق واختار <b>«فتح في Safari»</b>، وبعدين من Safari دوس <b>⬆️</b> ← <b>«إضافة إلى الشاشة الرئيسية»</b>.'
        : 'إنت فاتح الموقع من جوه فيسبوك أو إنستجرام. دوس <b>⋮</b> فوق واختار <b>«فتح في Chrome»</b>، وبعدين من قايمة Chrome اختار <b>«تثبيت التطبيق»</b>.');
      if (ios) return toast('على الآيفون: دوس زرار المشاركة <b>⬆️</b> تحت في Safari، وبعدين اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.');
      toast('من قايمة المتصفح <b>⋮</b> اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.');
    }));
  });
})();
