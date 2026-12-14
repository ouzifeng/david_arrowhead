// Contact form: posts to Formspree. Set FORM_ID to the XXXX in https://formspree.io/f/XXXX.
const FORM_ID = '';

document.querySelectorAll('form.letter').forEach((form) => {
  const help = form.querySelector('#letter-help');
  const button = form.querySelector('button[type="submit"]');
  if (FORM_ID) form.dataset.endpoint = `https://formspree.io/f/${FORM_ID}`;
  const fail = (input, text) => {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', help.id);
    help.textContent = text;
    help.dataset.state = 'error';
    input.focus();
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const { name, email, message } = form.elements;
    if (!name.value.trim()) return fail(name, 'A name would help.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) return fail(email, 'That address looks incomplete. Write it as name@example.com.');
    if (message.value.trim().length < 4) return fail(message, 'Say a little more and I will read it.');
    if (!form.dataset.endpoint) {
      help.dataset.state = 'error';
      help.textContent = 'Nothing was sent: this form is not connected yet. Please try again soon.';
      return;
    }
    button.setAttribute('aria-busy', 'true');
    button.disabled = true;
    help.dataset.state = '';
    help.textContent = 'Sending.';
    try {
      const data = new FormData(form);
      data.append('_subject', `davidarrowhead.com contact: ${name.value.trim()}`);
      const res = await fetch(form.dataset.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      help.dataset.state = 'done';
      help.textContent = 'Thank you. Your message has arrived, and I will write back.';
    } catch {
      help.dataset.state = 'error';
      help.textContent = 'That did not go through. Try again in a minute.';
    } finally {
      button.removeAttribute('aria-busy');
      button.disabled = false;
    }
  });
});
