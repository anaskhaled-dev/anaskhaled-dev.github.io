const PAYMENT_LINK = '#';

const EMAIL_ADDRESS = 'anas.khaled1423@gmail.com';
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function applyPaymentLinks(): void {
  const buttons = document.querySelectorAll<HTMLAnchorElement>('[data-payment-link]');
  buttons.forEach((button) => {
    button.href = PAYMENT_LINK;
    if (PAYMENT_LINK !== '#') {
      button.target = '_blank';
      button.rel = 'noopener noreferrer';
    }
  });
}

function initScrollReveal(): void {
  const elements = document.querySelectorAll<HTMLElement>('.reveal');
  if (elements.length === 0) return;

  if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  elements.forEach((el) => observer.observe(el));

  reducedMotionQuery.addEventListener('change', (event) => {
    if (event.matches) {
      observer.disconnect();
      elements.forEach((el) => el.classList.add('is-visible'));
    }
  });
}

function initActiveNav(): void {
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  if (sections.length === 0 || navLinks.length === 0) return;

  const setActive = (id: string): void => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length > 0) {
        setActive(visible[0].target.id);
      }
    },
    {
      rootMargin: '-30% 0px -55% 0px',
      threshold: [0, 0.25, 0.5, 0.75],
    }
  );

  sections.forEach((section) => observer.observe(section));
}

function initMobileMenu(): void {
  const toggleBtn = document.getElementById('menu-toggle') as HTMLButtonElement | null;
  const drawer = document.getElementById('mobile-menu');
  const backdrop = document.getElementById('mobile-backdrop');
  const closeBtn = document.getElementById('drawer-close') as HTMLButtonElement | null;

  if (!toggleBtn || !drawer || !backdrop || !closeBtn) return;

  const focusableSelector =
    'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  let isOpen = false;

  const getFocusable = (): HTMLElement[] =>
    Array.from(drawer.querySelectorAll<HTMLElement>(focusableSelector));

  const openMenu = (): void => {
    isOpen = true;
    drawer.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add('menu-open');
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.setAttribute('aria-label', 'Close navigation menu');
    closeBtn.focus();
  };

  const closeMenu = (restoreFocus = true): void => {
    if (!isOpen) return;
    isOpen = false;
    drawer.hidden = true;
    backdrop.hidden = true;
    document.body.classList.remove('menu-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-label', 'Open navigation menu');
    if (restoreFocus) {
      toggleBtn.focus();
    }
  };

  toggleBtn.addEventListener('click', () => {
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  closeBtn.addEventListener('click', () => closeMenu());
  backdrop.addEventListener('click', () => closeMenu());

  drawer.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => closeMenu(false));
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key === 'Tab') {
      const focusable = getFocusable();
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  const desktopQuery = window.matchMedia('(min-width: 861px)');
  desktopQuery.addEventListener('change', (event) => {
    if (event.matches && isOpen) {
      closeMenu(false);
    }
  });
}

function initCopyEmail(): void {
  const copyBtn = document.getElementById('copy-email-btn') as HTMLButtonElement | null;
  const copyLabel = document.getElementById('copy-email-label');
  const copyStatus = document.getElementById('copy-status');

  if (!copyBtn || !copyLabel || !copyStatus) return;

  let resetTimer: number | undefined;

  const showCopied = (): void => {
    copyLabel.textContent = 'Copied';
    copyStatus.textContent = 'Email address copied to clipboard.';
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      copyLabel.textContent = 'Copy';
      copyStatus.textContent = '';
    }, 2200);
  };

  copyBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(EMAIL_ADDRESS);
        showCopied();
        return;
      }
    } catch {
    }

    const helper = document.createElement('textarea');
    helper.value = EMAIL_ADDRESS;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    document.body.removeChild(helper);
    showCopied();
  });
}

function initContactForm(): void {
  const form = document.getElementById('contact-form') as HTMLFormElement | null;
  const successBox = document.getElementById('form-success');
  const nameInput = document.getElementById('contact-name') as HTMLInputElement | null;
  const emailInput = document.getElementById('contact-email') as HTMLInputElement | null;
  const messageInput = document.getElementById('contact-message') as HTMLTextAreaElement | null;
  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  const messageError = document.getElementById('message-error');

  if (
    !form ||
    !successBox ||
    !nameInput ||
    !emailInput ||
    !messageInput ||
    !nameError ||
    !emailError ||
    !messageError
  ) {
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const setFieldError = (
    input: HTMLInputElement | HTMLTextAreaElement,
    errorEl: HTMLElement,
    message: string
  ): void => {
    errorEl.textContent = message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  };

  const validateName = (): boolean => {
    const value = nameInput.value.trim();
    if (value.length < 2) {
      setFieldError(nameInput, nameError, 'Please enter your name (at least 2 characters).');
      return false;
    }
    setFieldError(nameInput, nameError, '');
    return true;
  };

  const validateEmail = (): boolean => {
    const value = emailInput.value.trim();
    if (!emailPattern.test(value)) {
      setFieldError(emailInput, emailError, 'Please enter a valid email address.');
      return false;
    }
    setFieldError(emailInput, emailError, '');
    return true;
  };

  const validateMessage = (): boolean => {
    const value = messageInput.value.trim();
    if (value.length < 10) {
      setFieldError(
        messageInput,
        messageError,
        'Please write a short message (at least 10 characters).'
      );
      return false;
    }
    setFieldError(messageInput, messageError, '');
    return true;
  };

  nameInput.addEventListener('blur', validateName);
  emailInput.addEventListener('blur', validateEmail);
  messageInput.addEventListener('blur', validateMessage);

  nameInput.addEventListener('input', () => {
    if (nameError.textContent) validateName();
  });

  emailInput.addEventListener('input', () => {
    if (emailError.textContent) validateEmail();
  });

  messageInput.addEventListener('input', () => {
    if (messageError.textContent) validateMessage();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isMessageValid = validateMessage();

    if (!isNameValid) {
      nameInput.focus();
      return;
    }
    if (!isEmailValid) {
      emailInput.focus();
      return;
    }
    if (!isMessageValid) {
      messageInput.focus();
      return;
    }

    form.hidden = true;
    successBox.hidden = false;
  });
}

applyPaymentLinks();
initScrollReveal();
initActiveNav();
initMobileMenu();
initCopyEmail();
initContactForm();
