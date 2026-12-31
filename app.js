/**
 * PARCERO — Scripts da Landing Page e Páginas Legais
 * - Aplica configurações de window.PARCERO_LP_CONFIG
 * - Controla navegação mobile acessível
 * - Valida e envia o formulário da Turma Fundadora ao Supabase (beta_signups)
 * - Garante que nenhum dado pessoal vá para console, URL ou analytics
 */
(function () {
  'use strict';

  const CONFIG = window.PARCERO_LP_CONFIG || {};
  const PAGE_LOADED_AT = Date.now();
  const COOLDOWN_KEY = 'parcero_lp_last_submit_ts';

  // ─── 1. Aplicar configurações centralizadas na UI ─────────────────────────
  function applyConfig() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll('[data-current-year]').forEach((el) => {
      el.textContent = year;
    });

    // Links "Entrar" (MVP)
    if (CONFIG.dominioMvp) {
      document.querySelectorAll('[data-mvp-link]').forEach((el) => {
        el.setAttribute('href', CONFIG.dominioMvp);
      });
    }

    // Região da primeira turma (se definida)
    if (CONFIG.primeiraTurmaRegiao) {
      document.querySelectorAll('[data-primeira-turma]').forEach((el) => {
        el.textContent = `Primeira turma em foco: ${CONFIG.primeiraTurmaRegiao}. O lançamento segue uma cidade/região por vez para garantir liquidez local.`;
      });
    }

    // Condição especial de fundador (se definida)
    if (CONFIG.condicaoFundador) {
      document.querySelectorAll('[data-condicao-fundador]').forEach((el) => {
        el.textContent = CONFIG.condicaoFundador;
      });
    }

    // Prazo de candidaturas e vagas restantes reais (somente se definidos)
    const metaBadgesWrap = document.getElementById('founder-meta-badges');
    if (metaBadgesWrap) {
      if (CONFIG.prazoCandidaturas) {
        const badge = document.createElement('span');
        badge.className = 'founder-meta-badge';
        badge.textContent = `Candidaturas até ${CONFIG.prazoCandidaturas}`;
        metaBadgesWrap.appendChild(badge);
      }
      if (typeof CONFIG.vagasRestantesReais === 'number' && CONFIG.vagasRestantesReais >= 0) {
        const badge = document.createElement('span');
        badge.className = 'founder-meta-badge';
        badge.textContent = `${CONFIG.vagasRestantesReais} vagas restantes`;
        metaBadgesWrap.appendChild(badge);
      }
    }

    // Canal oficial de contato (e-mail e/ou WhatsApp, somente se definidos)
    const hasEmail = Boolean(CONFIG.contatoEmail);
    const hasWa = Boolean(CONFIG.contatoWhatsappNumero && CONFIG.contatoWhatsappExibicao);

    if (hasEmail) {
      document.querySelectorAll('[data-contact-link]').forEach((el) => {
        el.setAttribute('href', `mailto:${CONFIG.contatoEmail}`);
      });
    }

    document.querySelectorAll('[data-contact-block]').forEach((block) => {
      if (!hasEmail && !hasWa) return;
      block.textContent = '';

      if (hasEmail) {
        const p = document.createElement('p');
        p.append('E-mail: ');
        const a = document.createElement('a');
        a.href = `mailto:${CONFIG.contatoEmail}`;
        a.textContent = CONFIG.contatoEmail;
        p.appendChild(a);
        block.appendChild(p);
      }

      if (hasWa) {
        const p = document.createElement('p');
        p.append('WhatsApp: ');
        const a = document.createElement('a');
        a.href = `https://wa.me/${String(CONFIG.contatoWhatsappNumero).replace(/\D/g, '')}`;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = CONFIG.contatoWhatsappExibicao;
        p.appendChild(a);
        block.appendChild(p);
      }
    });

    // Razão social / CNPJ no rodapé e páginas legais (somente se definidos)
    if (CONFIG.razaoSocial || CONFIG.cnpj) {
      const parts = [];
      if (CONFIG.razaoSocial) parts.push(CONFIG.razaoSocial);
      if (CONFIG.cnpj) parts.push(`CNPJ: ${CONFIG.cnpj}`);
      const legalEntityText = parts.join(' · ');

      document.querySelectorAll('[data-legal-entity]').forEach((el) => {
        el.textContent = legalEntityText;
        el.hidden = false;
      });
    }
  }

  // ─── 2. Navbar scroll & Menu mobile acessível ─────────────────────────────
  function initNavigation() {
    const navbar = document.getElementById('navbar');
    if (navbar) {
      const onScroll = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 8);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    const hamburger = document.getElementById('navbar-hamburger');
    const drawer = document.getElementById('navbar-drawer');
    if (!hamburger || !drawer) return;

    function openDrawer() {
      hamburger.classList.add('open');
      drawer.classList.add('open');
      drawer.hidden = false;
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Fechar menu');
      document.body.style.overflow = 'hidden';
    }

    function closeDrawer(restoreFocus) {
      hamburger.classList.remove('open');
      drawer.classList.remove('open');
      drawer.hidden = true;
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Abrir menu');
      document.body.style.overflow = '';
      if (restoreFocus) hamburger.focus();
    }

    hamburger.addEventListener('click', () => {
      if (drawer.classList.contains('open')) {
        closeDrawer(false);
      } else {
        openDrawer();
      }
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeDrawer(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('open')) {
        closeDrawer(true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && drawer.classList.contains('open')) {
        closeDrawer(false);
      }
    });
  }

  // ─── 3. Máscara e validação de WhatsApp brasileiro ────────────────────────
  function sanitizeBrazilDigits(raw) {
    let digits = String(raw || '').replace(/\D/g, '');
    if (digits.startsWith('55') && digits.length > 11) {
      digits = digits.slice(2);
    }
    return digits.slice(0, 11);
  }

  function formatBrazilPhone(raw) {
    const digits = sanitizeBrazilDigits(raw);
    if (!digits) return '';
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  function isValidBrazilWhatsApp(raw) {
    const digits = sanitizeBrazilDigits(raw);
    if (digits.length !== 10 && digits.length !== 11) return false;
    // Rejeita sequências com todos os dígitos iguais
    if (/^(\d)\1+$/.test(digits)) return false;
    // DDD brasileiro válido: 11 a 99, sem terminação 0 (10, 20, etc.)
    const ddd = Number(digits.slice(0, 2));
    if (ddd < 11 || ddd > 99 || ddd % 10 === 0) return false;
    // Celular de 11 dígitos no Brasil começa com 9 após o DDD
    if (digits.length === 11 && digits[2] !== '9') return false;
    return true;
  }

  function isValidEmail(raw) {
    const value = String(raw || '').trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  // ─── 4. Formulário da Turma Fundadora ─────────────────────────────────────
  function initFounderForm() {
    const form = document.getElementById('turma-form');
    if (!form) return;

    const formBody = document.getElementById('form-body');
    const formSuccess = document.getElementById('form-success');
    const successTitle = document.getElementById('success-title');
    const successMessage = document.getElementById('success-message');
    const globalError = document.getElementById('form-global-error');
    const submitBtn = document.getElementById('btn-submit');
    const submitLabel = document.getElementById('btn-submit-label');

    const nomeInput = document.getElementById('f-nome');
    const emailInput = document.getElementById('f-email');
    const waInput = document.getElementById('f-whatsapp');
    const cidadeInput = document.getElementById('f-cidade');
    const estadoSelect = document.getElementById('f-estado');
    const perfilSelect = document.getElementById('f-perfil');
    const interesseSelect = document.getElementById('f-interesse');
    const creciInput = document.getElementById('f-creci');
    const termsCheckbox = document.getElementById('f-termos');
    const termsWrap = document.getElementById('terms-wrap');
    const honeypotInput = document.getElementById('f-website');

    // Máscara WhatsApp em tempo real
    waInput.addEventListener('input', () => {
      waInput.value = formatBrazilPhone(waInput.value);
      clearFieldError(waInput, 'err-whatsapp');
    });

    waInput.addEventListener('paste', (event) => {
      event.preventDefault();
      const text = (event.clipboardData || window.clipboardData).getData('text');
      waInput.value = formatBrazilPhone(text);
      clearFieldError(waInput, 'err-whatsapp');
    });

    function setFieldError(inputEl, errId, show) {
      const errEl = document.getElementById(errId);
      if (inputEl) {
        inputEl.setAttribute('aria-invalid', show ? 'true' : 'false');
      }
      if (errEl) {
        errEl.classList.toggle('show', show);
      }
    }

    function clearFieldError(inputEl, errId) {
      if (inputEl && inputEl.getAttribute('aria-invalid') === 'true') {
        setFieldError(inputEl, errId, false);
      }
    }

    // Limpa erro ao digitar/alterar
    [
      [nomeInput, 'err-nome'],
      [emailInput, 'err-email'],
      [cidadeInput, 'err-cidade'],
      [estadoSelect, 'err-estado'],
      [perfilSelect, 'err-perfil'],
      [interesseSelect, 'err-interesse'],
    ].forEach(([el, errId]) => {
      if (!el) return;
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => clearFieldError(el, errId));
    });

    termsCheckbox.addEventListener('change', () => {
      if (termsCheckbox.checked) {
        termsWrap.classList.remove('error');
        setFieldError(termsCheckbox, 'err-termos', false);
      }
    });

    function showGlobalError(msg) {
      globalError.textContent = msg;
      globalError.classList.add('show');
    }

    function hideGlobalError() {
      globalError.textContent = '';
      globalError.classList.remove('show');
    }

    function setSubmitting(isLoading) {
      submitBtn.disabled = isLoading;
      submitBtn.classList.toggle('loading', isLoading);
      submitLabel.textContent = isLoading
        ? 'Enviando candidatura...'
        : 'Enviar candidatura para a Turma Fundadora';
    }

    function showSuccessState(customTitle, customMessage) {
      if (customTitle && successTitle) successTitle.textContent = customTitle;
      if (customMessage && successMessage) successMessage.textContent = customMessage;
      formBody.classList.add('hide');
      formSuccess.classList.add('show');
      formSuccess.focus();
    }

    function validateAll() {
      const nomeOk = nomeInput.value.trim().length >= 2;
      const emailOk = isValidEmail(emailInput.value);
      const waOk = isValidBrazilWhatsApp(waInput.value);
      const cidadeOk = cidadeInput.value.trim().length >= 2;
      const estadoOk = Boolean(estadoSelect.value);
      const perfilOk = Boolean(perfilSelect.value);
      const interesseOk = Boolean(interesseSelect.value);
      const termosOk = termsCheckbox.checked;

      setFieldError(nomeInput, 'err-nome', !nomeOk);
      setFieldError(emailInput, 'err-email', !emailOk);
      setFieldError(waInput, 'err-whatsapp', !waOk);
      setFieldError(cidadeInput, 'err-cidade', !cidadeOk);
      setFieldError(estadoSelect, 'err-estado', !estadoOk);
      setFieldError(perfilSelect, 'err-perfil', !perfilOk);
      setFieldError(interesseSelect, 'err-interesse', !interesseOk);
      termsWrap.classList.toggle('error', !termosOk);
      setFieldError(termsCheckbox, 'err-termos', !termosOk);

      const checks = [
        [nomeOk, nomeInput],
        [emailOk, emailInput],
        [waOk, waInput],
        [cidadeOk, cidadeInput],
        [estadoOk, estadoSelect],
        [perfilOk, perfilSelect],
        [interesseOk, interesseSelect],
        [termosOk, termsCheckbox],
      ];

      const firstInvalid = checks.find(([ok]) => !ok);
      if (firstInvalid) {
        firstInvalid[1].focus();
        return false;
      }
      return true;
    }

    function getCooldownRemainingSeconds() {
      try {
        const lastTs = Number(localStorage.getItem(COOLDOWN_KEY) || '0');
        const cooldownMs =
          typeof CONFIG.submitCooldownMs === 'number' ? CONFIG.submitCooldownMs : 60000;
        const diff = Date.now() - lastTs;
        if (lastTs > 0 && diff < cooldownMs) {
          return Math.ceil((cooldownMs - diff) / 1000);
        }
      } catch (_) {
        // localStorage pode estar indisponível em navegação restrita
      }
      return 0;
    }

    function markSubmissionTimestamp() {
      try {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch (_) {
        // ignora silenciosamente
      }
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      hideGlobalError();

      // 1) Honeypot: se preenchido por robô, encerra silenciosamente sem chamar o banco
      if (honeypotInput && honeypotInput.value.trim() !== '') {
        showSuccessState(
          'Candidatura recebida!',
          'Obrigado pelo interesse na Turma Fundadora do Parcero. Nossa equipe avalia os perfis por região e entrará em contato pelos canais informados.'
        );
        return;
      }

      // 2) Validação de campos
      if (!validateAll()) {
        showGlobalError('Revise os campos destacados antes de enviar sua candidatura.');
        return;
      }

      // 3) Trava contra envio instantâneo automatizado
      const minDelay =
        typeof CONFIG.minSubmitDelayMs === 'number' ? CONFIG.minSubmitDelayMs : 2000;
      if (Date.now() - PAGE_LOADED_AT < minDelay) {
        showGlobalError('Aguarde alguns segundos e clique novamente para enviar sua candidatura.');
        return;
      }

      // 4) Trava contra envios repetidos
      const remainingSeconds = getCooldownRemainingSeconds();
      if (remainingSeconds > 0) {
        showGlobalError(
          `Uma candidatura foi enviada recentemente deste dispositivo. Aguarde ${remainingSeconds} segundos antes de tentar novamente.`
        );
        return;
      }

      setSubmitting(true);

      // Compatibilidade com a tabela beta_signups existente (sem alterar Supabase):
      // - creci é NOT NULL no banco atual -> envia 'NAO_INFORMADO' quando deixado em branco
      // - interesse_principal ainda não possui coluna dedicada -> registrado em source
      const creciRaw = creciInput.value.trim();
      const interesseVal = interesseSelect.value;

      const payload = {
        nome: nomeInput.value.trim(),
        email: emailInput.value.trim().toLowerCase(),
        whatsapp: formatBrazilPhone(waInput.value),
        creci: creciRaw ? creciRaw.toUpperCase() : 'NAO_INFORMADO',
        cidade: cidadeInput.value.trim(),
        estado: estadoSelect.value,
        perfil_atuacao: perfilSelect.value,
        privacy_accepted_at: new Date().toISOString(),
        source: `landing_page|interesse:${interesseVal}`,
      };

      try {
        if (!window.supabase || typeof window.supabase.createClient !== 'function') {
          throw new Error('SUPABASE_UNAVAILABLE');
        }

        const sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey);
        const { error } = await sb.from('beta_signups').insert(payload);

        if (error) {
          // Código 23505 (e-mail duplicado): resposta amigável e neutra,
          // sem confirmar de forma insegura se o e-mail já existe no banco.
          if (error.code === '23505') {
            markSubmissionTimestamp();
            showSuccessState(
              'Recebemos seus dados!',
              'Caso você já tenha enviado uma candidatura anteriormente com essas informações, não é necessário reenviar. Nossa equipe analisa os perfis por região e entrará em contato pelos canais informados.'
            );
            return;
          }

          showGlobalError(
            'Não foi possível concluir o envio agora. Seus dados foram mantidos no formulário — tente novamente em instantes.'
          );
          setSubmitting(false);
          return;
        }

        markSubmissionTimestamp();
        showSuccessState(
          'Candidatura registrada!',
          'Recebemos seus dados para a Turma Fundadora do Parcero. Vamos analisar os perfis por região e entrar em contato pelo WhatsApp ou e-mail informados.'
        );
      } catch (_) {
        showGlobalError(
          'Não foi possível conectar ao servidor no momento. Seus dados continuam preenchidos — verifique sua conexão e tente novamente.'
        );
        setSubmitting(false);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyConfig();
    initNavigation();
    initFounderForm();
  });
})();
