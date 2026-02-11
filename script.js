/* ============================================
   NO-CODE LAB Landing — script.js
   NEURALOGY
   ============================================ */

// === CONFIG — All placeholders in one place ===
const CONFIG = {
  // Facebook Pixel
  fbPixelId: 'YOUR_FB_PIXEL_ID',

  // Microsoft Clarity
  clarityId: 'YOUR_CLARITY_ID',

  // Google Analytics GA4
  ga4Id: 'YOUR_GA4_ID',

  // WayForPay
  merchantAccount: 'YOUR_MERCHANT_ACCOUNT',
  merchantDomainName: 'YOUR_MERCHANT_DOMAIN',
  merchantSignature: 'YOUR_MERCHANT_SIGNATURE',

  // Form submission endpoint (replace with your webhook/API URL)
  formAction: '',
};

// =============================================
// ANALYTICS INITIALIZATION
// =============================================

function initFBPixel() {
  if (CONFIG.fbPixelId === 'YOUR_FB_PIXEL_ID' || !window.fbq) return;
  fbq('init', CONFIG.fbPixelId);
  fbq('track', 'PageView');
}

function initGA4() {
  if (CONFIG.ga4Id === 'YOUR_GA4_ID') return;
  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + CONFIG.ga4Id;
  document.head.appendChild(script);
  script.onload = function () {
    gtag('js', new Date());
    gtag('config', CONFIG.ga4Id);
  };
}

function initClarity() {
  if (CONFIG.clarityId === 'YOUR_CLARITY_ID') return;
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1;
    t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CONFIG.clarityId);
}

// Track purchase event (called on successful WayForPay payment)
function trackPurchase(data) {
  if (CONFIG.fbPixelId !== 'YOUR_FB_PIXEL_ID' && window.fbq) {
    fbq('track', 'Purchase', {
      value: data && data.amount || 0,
      currency: data && data.currency || 'UAH',
    });
  }
  if (CONFIG.ga4Id !== 'YOUR_GA4_ID' && window.gtag) {
    gtag('event', 'purchase', {
      value: data && data.amount || 0,
      currency: data && data.currency || 'UAH',
      transaction_id: data && data.orderReference || '',
    });
  }
}

// =============================================
// WAYFORPAY (ready for future activation)
// =============================================

function openWayForPay(orderData) {
  if (typeof Wayforpay === 'undefined') {
    console.warn('WayForPay SDK not loaded. Uncomment the script tag in index.html.');
    return;
  }

  var wayforpay = new Wayforpay();
  wayforpay.run(
    Object.assign(
      {
        merchantAccount: CONFIG.merchantAccount,
        merchantDomainName: CONFIG.merchantDomainName,
        merchantSignature: CONFIG.merchantSignature,
        merchantTransactionSecureType: 'AUTO',
      },
      orderData
    ),
    function (response) { // approvedCallback
      trackPurchase({
        amount: response.amount,
        currency: response.currency,
        orderReference: response.orderReference,
      });
    },
    function (response) { // declinedCallback
      console.log('Payment declined:', response);
    },
    function (response) { // pendingCallback
      console.log('Payment pending:', response);
    }
  );
}

// =============================================
// SMOOTH SCROLL
// =============================================

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;

      var target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      var headerHeight = document.querySelector('.header') ? document.querySelector('.header').offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;

      window.scrollTo({ top: top, behavior: 'smooth' });

      // Close modal if open
      var overlay = document.querySelector('.overlay.active');
      if (overlay) {
        overlay.classList.remove('active');
        document.body.classList.remove('opened');
      }
    });
  });
}

// =============================================
// ACCORDION (Road Map, FAQ, Tariff mobile)
// =============================================

function initAccordion() {
  document.querySelectorAll('[data-accordion]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var parent = this.closest('.road-map__item, .faq__item, .tariff__mobile-content');
      if (!parent) return;

      parent.classList.toggle('active');
    });
  });
}

// =============================================
// ROAD MAP — Show all modules toggle
// =============================================

function initRoadMapToggle() {
  var toggleBtn = document.getElementById('roadMapToggle');
  var wrapper = document.querySelector('.road-map__wrapper');
  if (!toggleBtn || !wrapper) return;

  toggleBtn.addEventListener('click', function () {
    var isExpanded = wrapper.classList.toggle('expanded');
    toggleBtn.textContent = isExpanded ? 'Згорнути' : 'Показати всі блоки';
  });
}

// =============================================
// MODAL
// =============================================

function initModal() {
  var overlay = document.querySelector('.overlay[data-modal="tariff"]');
  if (!overlay) return;

  // Open modal
  document.querySelectorAll('[data-modal-open="tariff"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tariff = this.getAttribute('data-tariff') || '';
      var tariffInput = document.getElementById('modalTariff');
      if (tariffInput) tariffInput.value = tariff;

      overlay.classList.add('active');
      document.body.classList.add('opened');
    });
  });

  // Close modal — close button
  overlay.querySelectorAll('[data-modal-close]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      overlay.classList.remove('active');
      document.body.classList.remove('opened');
    });
  });

  // Close modal — click outside
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) {
      overlay.classList.remove('active');
      document.body.classList.remove('opened');
    }
  });

  // Close modal — Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      overlay.classList.remove('active');
      document.body.classList.remove('opened');
    }
  });

  // Modal form submit
  var modalForm = document.getElementById('modalForm');
  if (modalForm) {
    var modalPhone = modalForm.querySelector('.modal__phone');
    var modalSuccess = overlay.querySelector('.modal__success');

    modalForm.addEventListener('submit', function (e) {
      e.preventDefault();

      if (modalPhone && !isValidPhone(modalPhone.value)) {
        modalPhone.classList.add('input-error');
        return;
      }

      var formData = {
        name: modalForm.querySelector('[name="name"]') ? modalForm.querySelector('[name="name"]').value.trim() : '',
        phone: modalPhone ? modalPhone.value.trim() : '',
        tariff: document.getElementById('modalTariff') ? document.getElementById('modalTariff').value : '',
      };

      if (CONFIG.formAction) {
        fetch(CONFIG.formAction, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
          .then(function (response) {
            if (response.ok) {
              modalForm.hidden = true;
              if (modalSuccess) modalSuccess.hidden = false;
              trackLead();
            } else {
              alert('Помилка відправки. Спробуйте ще раз.');
            }
          })
          .catch(function () {
            alert("Помилка з'єднання. Спробуйте ще раз.");
          });
      } else {
        console.log('Modal form submitted (no endpoint configured):', formData);
        modalForm.hidden = true;
        if (modalSuccess) modalSuccess.hidden = false;
        trackLead();
      }
    });

    if (modalPhone) {
      modalPhone.addEventListener('input', function () {
        this.classList.remove('input-error');
      });
    }
  }
}

// =============================================
// REGISTRATION FORM
// =============================================

function isValidPhone(value) {
  var digits = value.replace(/\D/g, '');
  return digits.length >= 10;
}

function trackLead() {
  if (CONFIG.fbPixelId !== 'YOUR_FB_PIXEL_ID' && window.fbq) {
    fbq('track', 'Lead');
  }
  if (CONFIG.ga4Id !== 'YOUR_GA4_ID' && window.gtag) {
    gtag('event', 'generate_lead', { event_category: 'registration' });
  }
}

function initForm() {
  var form = document.getElementById('registerForm');
  if (!form) return;

  var phoneInput = document.getElementById('phone');
  var termsInput = document.getElementById('terms');
  var successBlock = document.getElementById('formSuccess');

  phoneInput.addEventListener('input', function () {
    this.classList.remove('input-error');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    phoneInput.classList.remove('input-error');
    var isValid = true;

    if (!isValidPhone(phoneInput.value)) {
      phoneInput.classList.add('input-error');
      isValid = false;
    }

    if (!termsInput.checked) {
      isValid = false;
    }

    if (!isValid) return;

    var formData = {
      phone: phoneInput.value.trim(),
    };

    if (CONFIG.formAction) {
      fetch(CONFIG.formAction, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
        .then(function (response) {
          if (response.ok) {
            showSuccess();
          } else {
            alert('Помилка відправки. Спробуйте ще раз.');
          }
        })
        .catch(function () {
          alert("Помилка з'єднання. Спробуйте ще раз.");
        });
    } else {
      console.log('Form submitted (no endpoint configured):', formData);
      showSuccess();
    }
  });

  function showSuccess() {
    form.hidden = true;
    successBlock.hidden = false;
    trackLead();
  }
}

// =============================================
// INIT
// =============================================

document.addEventListener('DOMContentLoaded', function () {
  initFBPixel();
  initGA4();
  initClarity();
  initSmoothScroll();
  initAccordion();
  initRoadMapToggle();
  initModal();
  initForm();
});
