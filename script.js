/* ==========================================================================
   Cleaning 2 Shine — Scripts
   ========================================================================== */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent = new Date().getFullYear();

  /* ---------- Form submission config ---------- */
  // Replace with a real key from https://web3forms.com (free, no backend).
  const WEB3FORMS_KEY = 'YOUR_ACCESS_KEY_HERE';
  const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

  async function submitForm(payload) {
    // If key not configured → fall back to mailto so leads are never lost.
    if (!WEB3FORMS_KEY || WEB3FORMS_KEY === 'YOUR_ACCESS_KEY_HERE') {
      const lines = Object.entries(payload).map(([k, v]) => `${k}: ${v ?? ''}`).join('\n');
      const subject = encodeURIComponent('Cleaning 2 Shine — New website inquiry');
      const body = encodeURIComponent(lines);
      location.href = `mailto:cleaning2shine@gmail.com?subject=${subject}&body=${body}`;
      return { ok: true, fallback: true };
    }
    try {
      const fd = new FormData();
      fd.append('access_key', WEB3FORMS_KEY);
      fd.append('subject', 'Cleaning 2 Shine — New website inquiry');
      fd.append('from_name', 'Cleaning 2 Shine Website');
      for (const [k, v] of Object.entries(payload)) fd.append(k, v ?? '');
      const res = await fetch(WEB3FORMS_ENDPOINT, { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok && data.success !== false };
    } catch (err) {
      console.error('Form submit failed', err);
      return { ok: false };
    }
  }

  /* ---------- Safe storage helpers (Safari private mode) ---------- */
  const safeStorage = (() => {
    try {
      const s = window.sessionStorage;
      s.setItem('__t', '1'); s.removeItem('__t');
      return s;
    } catch {
      const mem = {};
      return { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } };
    }
  })();
  const safeLocal = (() => {
    try {
      const s = window.localStorage;
      s.setItem('__t', '1'); s.removeItem('__t');
      return s;
    } catch {
      const mem = {};
      return { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } };
    }
  })();

  /* ---------- Scroll: nav, progress bar, back-to-top ---------- */
  const nav = document.getElementById('nav');
  const scrollbar = document.getElementById('scrollbar');
  const totop = document.getElementById('totop');
  const mobileMenu = document.getElementById('mobileMenu');

  const positionMobileMenu = () => {
    if (!mobileMenu.classList.contains('open')) return;
    const r = nav.getBoundingClientRect();
    mobileMenu.style.top = (r.bottom + 4) + 'px';
  };

  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 20);
    const h = document.documentElement.scrollHeight - innerHeight;
    scrollbar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
    totop.classList.toggle('show', scrollY > 600);
    document.getElementById('dotrail').classList.toggle('show', scrollY > 500);
    positionMobileMenu();
  };
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
  addEventListener('resize', positionMobileMenu);
  totop.addEventListener('click', () => scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'}));

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const closeMenu = () => { mobileMenu.classList.remove('open'); burger.setAttribute('aria-expanded','false'); };
  burger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    if (open) positionMobileMenu();
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Active nav + dot rail (aria-current="location") ---------- */
  const links = [...document.querySelectorAll('#navLinks a')];
  const dots  = [...document.querySelectorAll('#dotrail a')];
  const sections = [...document.querySelectorAll('section[id]')].filter(s =>
    links.some(a => a.getAttribute('href') === '#' + s.id) || dots.some(d => d.dataset.section === s.id));
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const id = en.target.id;
      links.forEach(a => a.removeAttribute('aria-current'));
      dots.forEach(d => d.classList.remove('is-active'));
      const a = links.find(x => x.getAttribute('href') === '#' + id);
      if (a) a.setAttribute('aria-current','location');
      const d = dots.find(x => x.dataset.section === id);
      if (d) d.classList.add('is-active');
    });
  }, {rootMargin:'-45% 0px -50% 0px'});
  sections.forEach(s => navIO.observe(s));

  /* ---------- Marquee pause ---------- */
  const mqWrap = document.querySelector('.marquee-wrap'), mqBtn = document.getElementById('mqPause');
  mqBtn.addEventListener('click', () => {
    const p = mqWrap.classList.toggle('is-paused');
    mqBtn.setAttribute('aria-pressed', String(p));
    mqBtn.setAttribute('aria-label', p ? 'Play scrolling banner' : 'Pause scrolling banner');
  });

  /* ---------- Scroll reveal ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, {threshold:.12, rootMargin:'0px 0px -40px'});
  document.querySelectorAll('[data-reveal]').forEach(el => revealIO.observe(el));

  /* ---------- Count-up numbers ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || '0', 10);
      if (reduce) { el.textContent = target.toFixed(dec); countIO.unobserve(el); return; }
      const dur = 1600, start = performance.now();
      const step = t => {
        const p = Math.min((t - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toFixed(dec);
      };
      requestAnimationFrame(step);
      countIO.unobserve(el);
    });
  }, {threshold:.6});
  counters.forEach(c => countIO.observe(c));

  /* ---------- Before / after ---------- */
  const ba = document.querySelector('.ba');
  const baRange = ba.querySelector('input[type=range]');
  const setPos = v => ba.style.setProperty('--p', v + '%');
  baRange.addEventListener('input', e => setPos(e.target.value));
  setPos(baRange.value);

  /* ---------- Testimonial slider (respects reduced motion + focus) ---------- */
  const track = document.getElementById('tTrack');
  const slides = [...track.children];
  const dotsWrap = document.getElementById('tdots');
  const slider = document.getElementById('tslider');
  let tIndex = 0;
  let tAutoplay = null;

  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.className = 'tsdot';
    b.setAttribute('role','tab');
    b.setAttribute('aria-label', `Go to slide ${i+1}`);
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    b.addEventListener('click', () => goSlide(i));
    dotsWrap.appendChild(b);
  });
  const tdots = [...dotsWrap.children];
  const goSlide = i => {
    tIndex = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${tIndex * 100}%)`;
    tdots.forEach((d, j) => d.setAttribute('aria-selected', String(j === tIndex)));
    slides.forEach((s, j) => s.setAttribute('aria-hidden', String(j !== tIndex)));
  };
  goSlide(0);
  document.querySelectorAll('[data-tdir]').forEach(b =>
    b.addEventListener('click', () => goSlide(tIndex + parseInt(b.dataset.tdir, 10))));

  const startAutoplay = () => {
    if (reduce) return;
    clearInterval(tAutoplay);
    tAutoplay = setInterval(() => goSlide(tIndex + 1), 7000);
  };
  if (!reduce) {
    startAutoplay();
    slider.addEventListener('mouseenter', () => clearInterval(tAutoplay));
    slider.addEventListener('mouseleave', startAutoplay);
    slider.addEventListener('focusin',  () => clearInterval(tAutoplay));
    slider.addEventListener('focusout', startAutoplay);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearInterval(tAutoplay); else startAutoplay();
    });
  }

  /* ---------- Price estimator ---------- */
  const rates = {
    janitorial: {low:0.06, high:0.11, label:'Recurring Janitorial'},
    deep:       {low:0.12, high:0.22, label:'Deep Clean'},
    postcon:    {low:0.15, high:0.28, label:'Post-Construction'},
    floor:      {low:0.10, high:0.18, label:'Floor & Carpet Care'}
  };
  const freqMul = {daily:22, weekly:4.3, biweekly:2.2, monthly:1, onetime:0};
  const estSqft = document.getElementById('estsqft');
  const estSqftOut = document.getElementById('estSqftOut');
  const estFreq = document.getElementById('estfreq');
  const estLow = document.getElementById('estLow');
  const estHigh = document.getElementById('estHigh');
  const estSub = document.getElementById('estSub');
  const estMonthly = document.getElementById('estMonthly');
  const fmt = n => '$' + (Math.round(n / 10) * 10).toLocaleString('en-US');
  const updateEst = () => {
    const sqft = parseInt(estSqft.value, 10);
    const svc = document.querySelector('input[name=estservice]:checked').value;
    const freq = estFreq.value;
    const r = rates[svc];
    const low = sqft * r.low, high = sqft * r.high;
    estLow.textContent = fmt(low);
    estHigh.textContent = fmt(high);
    const pct = ((sqft - 500) / (50000 - 500)) * 100;
    estSqft.style.setProperty('--p', pct + '%');
    estSqftOut.textContent = sqft.toLocaleString() + ' sq ft';
    estSub.textContent = 'per visit · ' + r.label;
    if (freq === 'onetime') {
      estMonthly.textContent = 'One-time service';
    } else {
      const mul = freqMul[freq];
      estMonthly.textContent = `Monthly estimate: ${fmt(low * mul)} – ${fmt(high * mul)}`;
    }
  };
  estSqft.addEventListener('input', updateEst);
  estFreq.addEventListener('change', updateEst);
  document.querySelectorAll('input[name=estservice]').forEach(r => r.addEventListener('change', updateEst));
  updateEst();

  /* ---------- Focus trap helper ---------- */
  const trap = (container, e) => {
    const f = [...container.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')]
      .filter(el => !el.disabled && el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  /* ---------- Newsletter ---------- */
  const nlForm = document.getElementById('nlForm');
  const nlNote = document.getElementById('nlNote');
  nlForm.addEventListener('submit', async e => {
    e.preventDefault();
    const input = nlForm.querySelector('input');
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { input.focus(); return; }
    const btn = nlForm.querySelector('button');
    btn.disabled = true; btn.textContent = '…';
    const result = await submitForm({ email, source: 'Footer newsletter' });
    if (result.ok) {
      nlForm.innerHTML = '<p style="color:#7FE0A3;font-weight:700;font-size:.86rem">' + (result.fallback ? 'Your email app opened — press send to finish.' : '✓ You\'re subscribed.') + '</p>';
      nlNote.textContent = result.fallback ? 'No email app? Write to cleaning2shine@gmail.com.' : 'Thanks — first tips email arrives next week.';
    } else {
      btn.disabled = false; btn.textContent = 'Join';
      nlNote.textContent = 'Something went wrong — email us directly at cleaning2shine@gmail.com';
    }
  });

  /* ---------- Quote wizard ---------- */
  const modal    = document.getElementById('quoteModal');
  const form     = document.getElementById('quoteForm');
  const steps    = [...form.querySelectorAll('fieldset')];
  const bar      = document.getElementById('bar');
  const progWrap = bar.parentElement;
  const label    = document.getElementById('stepLabel');
  const backBtn  = document.getElementById('backBtn');
  const nextBtn  = document.getElementById('nextBtn');
  const success  = document.getElementById('successPanel');
  const foot     = modal.querySelector('.wizard__foot');
  const privacy  = modal.querySelector('.privacy');
  const titles   = ['Service','Space details','Contact','Review'];
  let step = 0, lastFocus = null;

  const openQuote = () => {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('.modal__close').focus();
  };
  const closeQuote = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (!success.hidden) resetWizard();
    lastFocus && lastFocus.focus();
  };
  const setRadio = (n, v) => { const r = [...form.querySelectorAll(`input[name=${n}]`)].find(x => x.value === v); if (r) r.checked = true; };
  document.querySelectorAll('[data-open-quote]').forEach(b => b.addEventListener('click', () => {
    closeMenu(); openQuote();
    if (b.dataset.service) { setRadio('service', b.dataset.service); step = 1; render(); }
    if (b.hasAttribute('data-from-estimate')) {
      const sq = parseInt(estSqft.value, 10);
      const svc = {janitorial:'Recurring Janitorial', deep:'One-Time Deep Clean', postcon:'Post-Construction', floor:'Floor & Carpet Care'}[document.querySelector('input[name=estservice]:checked').value];
      const fr = {daily:'Daily', weekly:'Weekly', biweekly:'Bi-weekly', monthly:'Monthly', onetime:'One-time'}[estFreq.value];
      setRadio('service', svc); form.sqft.value = sq < 2500 ? 'Under 2,500 sq ft' : sq < 7500 ? '2,500 – 7,500 sq ft' : sq < 15000 ? '7,500 – 15,000 sq ft' : sq < 30000 ? '15,000 – 30,000 sq ft' : '30,000+ sq ft';
      form.freq.value = fr; step = 1; render();
    }
  }));
  modal.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeQuote));
  addEventListener('keydown', e => {
    if (modal.hidden || !privacyModal.hidden || !lead.hidden) return;
    if (e.key === 'Escape') closeQuote();
    if (e.key === 'Tab') trap(modal, e);
  });

  const render = () => {
    steps.forEach((s, i) => s.hidden = i !== step);
    bar.style.width = ((step + 1) / steps.length * 100) + '%';
    progWrap.setAttribute('aria-valuenow', step + 1);
    label.textContent = `Step ${step + 1} of ${steps.length} · ${titles[step]}`;
    backBtn.disabled = step === 0;
    nextBtn.textContent = step === steps.length - 1 ? 'Submit request' : 'Continue';
    if (step === steps.length - 1) buildSummary();
    const first = steps[step].querySelector('input[type=text],input[type=email],input[type=tel],select,textarea');
    first && first.focus({preventScroll:true});
  };
  const showErr = (id, on) => document.getElementById(id).classList.toggle('show', on);
  const validate = () => {
    let ok = true;
    if (step === 0) {
      const sel = form.querySelector('input[name=service]:checked');
      showErr('err-service', !sel); ok = !!sel;
    }
    if (step === 1) { const p = !!form.querySelector('input[name=ptype]:checked'); showErr('err-ptype', !p); ok = p; }
    if (step === 2) {
      const name = document.getElementById('name');
      const email = document.getElementById('email');
      const phone = document.getElementById('phone');
      const nameBad  = !name.value.trim();
      const emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
      const pd = phone.value.replace(/\D/g,''); const phoneBad = pd.length > 0 && pd.length < 10;
      showErr('err-name', nameBad); showErr('err-email', emailBad); showErr('err-phone', phoneBad);
      name.setAttribute('aria-invalid', nameBad);
      email.setAttribute('aria-invalid', emailBad);
      phone.setAttribute('aria-invalid', phoneBad);
      ok = !(nameBad || emailBad || phoneBad);
      if (!ok) (nameBad ? name : emailBad ? email : phone).focus();
    }
    return ok;
  };
  const buildSummary = () => {
    const d = new FormData(form);
    const esc = v => String(v ?? '—').replace(/[<>&]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
    const rows = [
      ['Service', d.get('service')], ['Space type', d.get('ptype')],
      ['Size', d.get('sqft')], ['Frequency', d.get('freq')],
      ['Contact', d.get('name')], ['Company', d.get('company')],
      ['Email', d.get('email')], ['Phone', d.get('phone') || '—'], ['Notes', d.get('notes') || '—']
    ];
    document.getElementById('summaryList').innerHTML =
      rows.map(([k,v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
  };
  nextBtn.addEventListener('click', async () => {
    if (!validate()) return;
    if (step < steps.length - 1) { step++; render(); return; }

    // Final step → actually submit
    document.getElementById('submitErr').classList.remove('show');
    nextBtn.disabled = true;
    const originalText = nextBtn.textContent;
    nextBtn.textContent = 'Submitting…';
    const data = Object.fromEntries(new FormData(form).entries());
    data.source = 'Quote wizard';
    const result = await submitForm(data);
    if (result.ok) {
      if (result.fallback) {
        document.getElementById('successTitle').textContent = 'One last step: send the email';
        document.getElementById('successMsg').innerHTML = 'Your email app should have opened with your request filled in — just press <strong>Send</strong>. Nothing opened? Email <a href="mailto:cleaning2shine@gmail.com">cleaning2shine@gmail.com</a> or call <a href="tel:+17182165260">(718) 216-5260</a>.';
      }
      form.hidden = true; foot.hidden = true; privacy.hidden = true; success.hidden = false;
      success.querySelector('.btn').focus();
    } else {
      nextBtn.disabled = false;
      nextBtn.textContent = originalText;
      const se = document.getElementById('submitErr'); se.textContent = 'We couldn’t send your request. Please call (718) 216-5260 or email cleaning2shine@gmail.com.'; se.classList.add('show');
    }
  });
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.type !== 'radio') { e.preventDefault(); nextBtn.click(); } });
  function resetWizard() { form.reset(); form.hidden = false; foot.hidden = false; privacy.hidden = false; success.hidden = true; nextBtn.disabled = false; step = 0; render(); }
  backBtn.addEventListener('click', () => { if (step > 0) { step--; render(); } });
  render();

  /* ---------- Privacy modal ---------- */
  const privacyModal = document.getElementById('privacyModal');
  let privacyFocus = null;
  const openPrivacy = () => {
    privacyFocus = document.activeElement;
    privacyModal.hidden = false;
    document.body.style.overflow = 'hidden';
    privacyModal.querySelector('.modal__close').focus();
  };
  const closePrivacy = () => {
    privacyModal.hidden = true;
    if (modal.hidden && lead.hidden) document.body.style.overflow = '';
    privacyFocus && privacyFocus.focus();
  };
  document.querySelectorAll('[data-open-privacy]').forEach(b => b.addEventListener('click', openPrivacy));
  privacyModal.querySelectorAll('[data-privacy-close]').forEach(b => b.addEventListener('click', closePrivacy));
  addEventListener('keydown', e => {
    if (privacyModal.hidden) return;
    if (e.key === 'Escape') closePrivacy();
    if (e.key === 'Tab') trap(privacyModal, e);
  });

  /* ---------- Exit-intent lead magnet (heavily gated) ---------- */
  const lead = document.getElementById('leadModal');
  const leadForm = document.getElementById('leadForm');
  const leadNote = document.getElementById('leadNote');
  let leadFocus = null;

  // Track visits — only show on 2nd+ visit.
  let visits = parseInt(safeLocal.getItem('c2sVisits') || '0', 10) + 1;
  safeLocal.setItem('c2sVisits', String(visits));

  const isDesktop = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let leadShown = safeStorage.getItem('c2sLead') === '1';
  let engagementSeconds = 0;
  if (!leadShown && isDesktop) {
    setInterval(() => { engagementSeconds += 5; }, 5000);
  }

  const openLead = () => {
    if (leadShown) return;
    if (!modal.hidden) return;           // Don't interrupt the quote wizard
    if (!isDesktop) return;              // Desktop only
    if (visits < 2) return;              // 2nd+ visit only
    if (engagementSeconds < 60) return;  // 60s+ engagement on page
    leadShown = true;
    safeStorage.setItem('c2sLead', '1');
    leadFocus = document.activeElement;
    lead.hidden = false;
    lead.querySelector('input').focus();
  };
  const closeLead = () => { lead.hidden = true; leadFocus && leadFocus.focus(); };
  lead.querySelectorAll('[data-lead-close]').forEach(b => b.addEventListener('click', closeLead));
  addEventListener('keydown', e => {
    if (lead.hidden) return;
    if (e.key === 'Escape') closeLead();
    if (e.key === 'Tab') trap(lead, e);
  });
  document.addEventListener('mouseout', e => {
    if (!e.relatedTarget && e.clientY < 8) openLead();
  });

  leadForm.addEventListener('submit', async e => {
    e.preventDefault();
    const input = leadForm.querySelector('input');
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { input.focus(); return; }
    const btn = leadForm.querySelector('button');
    btn.disabled = true; btn.textContent = 'Sending…';
    const result = await submitForm({ email, source: 'Exit-intent checklist' });
    if (result.ok) {
      leadNote.textContent = result.fallback ? 'Your email app opened — press send and we’ll reply with the checklist.' : '✓ On its way — check your inbox in a minute.';
      leadForm.hidden = true;
    } else {
      btn.disabled = false; btn.textContent = 'Send it';
      leadNote.textContent = 'Something went wrong — email us directly at cleaning2shine@gmail.com';
    }
  });
})();