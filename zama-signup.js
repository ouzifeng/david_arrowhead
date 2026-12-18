const signupForm = document.querySelector('.band__signup');
const signupStatus = document.querySelector('#zama-status');
const signupButton = signupForm.querySelector('button');

signupForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (signupButton.disabled) return;

  signupButton.disabled = true;
  signupButton.textContent = 'Sending…';
  signupStatus.textContent = '';

  try {
    const response = await fetch(signupForm.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(signupForm),
    });
    const result = await response.json();
    if (!response.ok || result.status === 'failed') {
      signupStatus.textContent = 'Could not send your signup. Please try again.';
      return;
    }

    signupStatus.textContent = 'Check your inbox and click the button in my email to get Zama.';
    signupForm.reset();
  } catch {
    signupStatus.textContent = 'Could not reach the signup. Please try again.';
  } finally {
    signupButton.disabled = false;
    signupButton.textContent = 'Send me Zama';
  }
});
