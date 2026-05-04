
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && location.pathname.endsWith(href)) link.classList.add('active');
    if (location.pathname.endsWith('/') && href === 'index.html') link.classList.add('active');
  });

  const counters = document.querySelectorAll('[data-count]');
  const runCounter = (el) => {
    const target = Number(el.dataset.count || 0); const suffix = el.dataset.suffix || '';
    let start = 0; const steps = 48; const inc = target / steps;
    const tick = () => { start += inc; if (start >= target) { el.textContent = target + suffix; return; } el.textContent = Math.round(start) + suffix; requestAnimationFrame(tick); };
    tick();
  };
  const io = new IntersectionObserver((entries) => entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); io.unobserve(e.target); } }), {threshold:.5});
  counters.forEach(c => io.observe(c));

  document.querySelectorAll('.lead-form').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.classList.add('was-validated'); return; }
      const data = Object.fromEntries(new FormData(form).entries());
      data.source_page = document.title;
      data.created_at = new Date().toISOString();
      const alert = form.querySelector('.form-alert');
      try {
        const webhook = window.OMEGA_CRM_WEBHOOK || '';
        if (webhook) await fetch(webhook, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)});
        const leads = JSON.parse(localStorage.getItem('omega_leads') || '[]'); leads.push(data); localStorage.setItem('omega_leads', JSON.stringify(leads));
        if (alert) { alert.textContent = 'Thank you. Your request has been captured and our team will contact you shortly.'; alert.classList.remove('d-none'); }
        form.reset(); form.classList.remove('was-validated');
      } catch(err) {
        if (alert) { alert.textContent = 'Your form was saved locally. Please connect the CRM webhook in assets/js/main.js.'; alert.classList.remove('d-none'); }
      }
    });
  });
});
window.OMEGA_CRM_WEBHOOK = '';
