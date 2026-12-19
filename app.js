(() => {
  const config = window.AFTERGLOW_CONFIG || {studioEmail: '', checkoutLinks: {}};
  const root = document.documentElement;
  const builder = document.querySelector('.builder-section');
  const modal = document.getElementById('brief-modal');
  const form = document.getElementById('brief-form');
  const summary = document.getElementById('modal-summary');
  const submitButton = document.getElementById('brief-submit');
  const formNote = document.getElementById('form-note');
  const toast = document.getElementById('toast');
  const formSuccess = document.getElementById('form-success');
  const successCopy = document.getElementById('success-copy');
  const packageSelect = document.getElementById('package-select');
  const packageLabels = {
    spark: 'Flame Study · from $49',
    signature: 'Signature Loop · from $189',
    drop: 'Creator Drop · from $449',
  };
  const paletteLabels = {ember: 'Ember', orchid: 'Orchid', acid: 'Acid'};
  const motionLabels = {launch: 'The Launch', orbit: 'The Orbit'};
  let toastTimer;
  let lastFocus = null;

  document.getElementById('year').textContent = new Date().getFullYear();

  const selectedPalette = () => root.dataset.palette || 'ember';
  const selectedMotion = () => root.dataset.motion || 'launch';
  builder.dataset.palette = selectedPalette();
  builder.dataset.motion = selectedMotion();
  const currentBrief = () => ({
    package: packageSelect.value,
    palette: selectedPalette(),
    motion: selectedMotion(),
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim(),
    idea: form.elements.idea.value.trim(),
  });

  const briefText = (brief) => [
    'AFTERGLOW MOTION CLUB — CREATIVE BRIEF',
    '',
    `Package: ${packageLabels[brief.package] || brief.package}`,
    `Palette: ${paletteLabels[brief.palette] || brief.palette}`,
    `Entrance: ${motionLabels[brief.motion] || brief.motion}`,
    `Name: ${brief.name}`,
    `Email: ${brief.email}`,
    '',
    'Character / idea:',
    brief.idea || '(Add your character notes here)',
    '',
    'Created with the Afterglow Motion Club style maker.',
  ].join('\n');

  const downloadBrief = (brief) => {
    const blob = new Blob([briefText(brief)], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'afterglow-creative-brief.txt';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const showToast = (message) => {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  };

  const openModal = (packageName = packageSelect.value) => {
    lastFocus = document.activeElement;
    packageSelect.value = packageName;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    summary.textContent = `${packageLabels[packageName]} · ${paletteLabels[selectedPalette()]} · ${motionLabels[selectedMotion()]}`;
    form.hidden = false;
    formSuccess.hidden = true;
    submitButton.textContent = '';
    submitButton.append(document.createTextNode(config.studioEmail ? 'Send my brief ' : 'Save my brief '));
    const arrow = document.createElement('span');
    arrow.textContent = '↗';
    submitButton.append(arrow);
    formNote.textContent = config.studioEmail
      ? 'Your email app opens with your note ready. You can review it before sending.'
      : 'Download your brief and share it whenever you’re ready.';
    window.requestAnimationFrame(() => form.elements.name.focus());
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  };

  document.querySelectorAll('[data-palette-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      const palette = button.dataset.paletteChoice;
      root.dataset.palette = palette;
      builder.dataset.palette = palette;
      document.querySelectorAll('[data-palette-choice]').forEach((option) => {
        const active = option === button;
        option.classList.toggle('is-active', active);
        option.setAttribute('aria-pressed', String(active));
      });
      summary.textContent = `${packageLabels[packageSelect.value]} · ${paletteLabels[palette]} · ${motionLabels[selectedMotion()]}`;
    });
  });

  document.querySelectorAll('[data-motion-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      const motion = button.dataset.motionChoice;
      root.dataset.motion = motion;
      builder.dataset.motion = motion;
      document.querySelectorAll('[data-motion-choice]').forEach((option) => {
        const active = option === button;
        option.classList.toggle('is-active', active);
        option.setAttribute('aria-pressed', String(active));
      });
      document.querySelector('.preview-title').textContent = motion === 'orbit' ? 'THE ORBIT' : 'THE IGNITION';
      summary.textContent = `${packageLabels[packageSelect.value]} · ${paletteLabels[selectedPalette()]} · ${motionLabels[motion]}`;
    });
  });

  packageSelect.addEventListener('change', () => {
    summary.textContent = `${packageLabels[packageSelect.value]} · ${paletteLabels[selectedPalette()]} · ${motionLabels[selectedMotion()]}`;
  });

  document.querySelectorAll('[data-package-select]').forEach((button) => {
    button.addEventListener('click', () => {
      const packageName = button.dataset.packageSelect;
      const checkout = config.checkoutLinks && config.checkoutLinks[packageName];
      if (checkout) {
        window.location.assign(checkout);
        return;
      }
      packageSelect.value = packageName;
      document.getElementById('make').scrollIntoView({behavior: 'smooth'});
      showToast('Good choice. Make it yours in the style maker.');
    });
  });

  document.getElementById('open-brief').addEventListener('click', () => openModal());
  document.querySelectorAll('[data-close-modal]').forEach((button) => button.addEventListener('click', closeModal));
  document.getElementById('download-brief').addEventListener('click', () => {
    const brief = currentBrief();
    if (!brief.name || !brief.email) {
      form.reportValidity();
      return;
    }
    downloadBrief(brief);
    form.hidden = true;
    formSuccess.hidden = false;
    successCopy.textContent = 'Your brief is saved as a text file. Keep it handy and send it when you’re ready.';
  });
  document.getElementById('success-download').addEventListener('click', () => downloadBrief(currentBrief()));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const brief = currentBrief();
    if (config.studioEmail) {
      const subject = encodeURIComponent(`Motion brief from ${brief.name} — ${packageLabels[brief.package]}`);
      const body = encodeURIComponent(briefText(brief));
      window.location.href = `mailto:${encodeURIComponent(config.studioEmail)}?subject=${subject}&body=${body}`;
      form.hidden = true;
      formSuccess.hidden = false;
      successCopy.textContent = 'Your email app opened with the brief ready. Review it there and press send when you’re happy.';
      return;
    }
    downloadBrief(brief);
    form.hidden = true;
    formSuccess.hidden = false;
    successCopy.textContent = 'Your brief is ready. It was saved on this device so you can send it when you’re ready.';
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('is-open', open);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  }));
})();
