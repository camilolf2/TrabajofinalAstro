export function bindDemoForm(form: HTMLFormElement | null) {
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.reset();
    const ok = form.querySelector<HTMLElement>('.form-ok');
    if (!ok) return;
    ok.hidden = false;
    setTimeout(() => {
      ok.hidden = true;
    }, 4000);
  });
}
