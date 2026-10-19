import { site, inquiry } from './content.js';

/**
 * Slanje upita. Za sada otvara WhatsApp sa sastavljenom porukom.
 * Kad bude pravi endpoint (Formspree, Vercel funkcija), menja se samo ova funkcija:
 *
 *   await fetch('/api/upit', { method: 'POST', body: JSON.stringify(data) });
 */
export async function submitInquiry(data) {
  const url = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(composeMessage(data))}`;
  const win = window.open(url, '_blank');
  if (win) win.opener = null;
  else window.location.href = url;
  return { ok: true, channel: 'whatsapp' };
}

function formatDate(value) {
  if (!value) return '';
  const [y, m, d] = value.split('-');
  return `${Number(d)}. ${Number(m)}. ${y}.`;
}

export function composeMessage(data) {
  const lines = [];
  lines.push(data.name ? `Dobar dan, ovde ${data.name}.` : 'Dobar dan.');
  lines.push(`${data.detail ? `Zanima me: ${data.detail.toLowerCase()}` : inquiry.messages[data.interest]}.`);
  if (data.date) lines.push(`Datum: ${formatDate(data.date)}`);
  if (data.guests) lines.push(`Broj osoba: ${data.guests}`);
  lines.push(`Telefon: ${data.phone}`);
  if (data.message) lines.push('', data.message);
  return lines.join('\n');
}

const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const rules = {
  phone(value) {
    const digits = value.replace(/\D/g, '');
    if (!value.trim()) return 'Upišite broj telefona, da možemo da vam se javimo.';
    if (/[^\d\s+()/.-]/.test(value) || digits.length < 8 || digits.length > 15)
      return 'Broj nije potpun. Proverite da li ste upisali sve cifre.';
    return '';
  },
  name(value) {
    if (value.trim() && value.trim().length < 2) return 'Ime je prekratko.';
    return '';
  },
  date(value) {
    if (value && value < today()) return 'Taj datum je prošao. Izaberite neki od narednih dana.';
    return '';
  },
};

export function initForm() {
  const form = document.querySelector('[data-form]');
  if (!form) return;

  const status = form.querySelector('[data-form-status]');
  const fields = {
    name: form.elements.name,
    phone: form.elements.phone,
    date: form.elements.date,
  };
  const guests = form.elements.guests;
  const message = form.elements.message;
  let detail = '';
  let prefilled = '';
  let touched = false;

  fields.date.min = today();

  const setError = (key, text) => {
    const input = fields[key];
    const out = document.getElementById(`${input.id}-err`);
    out.textContent = text;
    if (text) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  };

  const validate = () => {
    let firstInvalid = null;
    for (const key of Object.keys(rules)) {
      const msg = rules[key](fields[key].value);
      setError(key, msg);
      if (msg && !firstInvalid) firstInvalid = fields[key];
    }
    return firstInvalid;
  };

  Object.keys(rules).forEach((key) => {
    const input = fields[key];
    input.addEventListener('blur', () => touched && setError(key, rules[key](input.value)));
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') setError(key, rules[key](input.value));
    });
  });

  /* Broj osoba, + i − */
  form.querySelectorAll('[data-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const min = Number(guests.min) || 1;
      const max = Number(guests.max) || 200;
      const next = Math.min(max, Math.max(min, (Number(guests.value) || min) + Number(btn.dataset.step)));
      guests.value = String(next);
    });
  });

  const collect = () => ({
    name: fields.name.value.trim(),
    phone: fields.phone.value.trim(),
    interest: form.elements.interest.value || 'sto',
    detail: form.elements.interest.value === 'koliba' ? detail : '',
    date: fields.date.value,
    guests: guests.value,
    message: message.value === prefilled ? '' : message.value.trim(),
  });

  const check = () => {
    touched = true;
    const invalid = validate();
    if (invalid) {
      status.textContent = 'Proverite označena polja.';
      invalid.focus();
      return null;
    }
    status.textContent = '';
    return collect();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = check();
    if (!data) return;
    await submitInquiry(data);
    status.textContent = `Otvaramo WhatsApp sa vašom porukom. Ako se ne otvori, pozovite ${site.phones[0].display}.`;
  });

  form.querySelector('[data-sms]')?.addEventListener('click', () => {
    const data = check();
    if (!data) return;
    window.location.href = `sms:${site.phones[0].tel}?&body=${encodeURIComponent(composeMessage(data))}`;
    status.textContent = 'Otvaramo poruke na vašem telefonu.';
  });

  /* Linkovi na sajtu koji unapred biraju šta vas zanima */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-inquiry]');
    if (!link) return;
    const value = link.dataset.inquiry;
    const radio = form.querySelector(`input[name="interest"][value="${value}"]`);
    if (radio) radio.checked = true;
    detail = link.dataset.inquiryDetail || '';
    const text = detail ? `Zanima me ${detail.toLowerCase()}.` : '';
    if (!message.value.trim() || message.value === prefilled) {
      message.value = text;
      prefilled = text;
    }
  });

  form.addEventListener('change', (e) => {
    if (e.target.name === 'interest' && e.target.value !== 'koliba') detail = '';
  });
}
