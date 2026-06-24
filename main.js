// Mobile menu toggle for small screens.
const mobileMenuButton = document.getElementById('mobileMenuButton');
const mobileMenu = document.getElementById('mobileMenu');
if (mobileMenuButton && mobileMenu) {
  mobileMenuButton.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });
}

// Initialize Swiper carousel for the hero section.
const heroSwiper = new Swiper('.hero-swiper', {
  loop: true,
  speed: 800,
  autoplay: {
    delay: 6000,
    disableOnInteraction: false,
  },
  navigation: {
    nextEl: '.swiper-button-next',
    prevEl: '.swiper-button-prev',
  },
  pagination: {
    el: '.swiper-pagination',
    clickable: true,
  },
});

// Cart state and helpers.
const cartButton = document.getElementById('cartButton');
const cartDrawer = document.getElementById('cartDrawer');
const closeCart = document.getElementById('closeCart');
const cartItemsContainer = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.getElementById('cartCount');
const checkoutButton = document.getElementById('checkoutButton');

let cart = JSON.parse(localStorage.getItem('uniqloCart') || '[]');

function saveCart() {
  localStorage.setItem('uniqloCart', JSON.stringify(cart));
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

function updateCartSummary(pulse = false) {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotal.textContent = formatCurrency(total);
  cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  checkoutButton.disabled = cart.length === 0;
  const drawerDanaButton = document.getElementById('drawerDanaButton');
  if (drawerDanaButton) {
    drawerDanaButton.disabled = cart.length === 0;
  }
  if (pulse && cartCount) {
    cartCount.classList.add('badge-pulse');
    cartCount.addEventListener('animationend', () => {
      cartCount.classList.remove('badge-pulse');
    }, { once: true });
  }
}

function renderCartItems() {
  if (!cartItemsContainer) return;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="text-sm text-slate-500">Belum ada item di keranjang.</p>';
    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="rounded-3xl border border-slate-200 bg-slate-50 p-4">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h3 class="text-sm font-semibold text-slate-950">${item.name}</h3>
          <p class="mt-1 text-xs text-slate-500">Harga satuan: ${formatCurrency(item.price)}</p>
        </div>
        <button data-id="${item.id}" class="remove-item rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-red transition hover:bg-slate-100">
          Hapus
        </button>
      </div>
      <div class="mt-4 flex items-center justify-between gap-4">
        <div class="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-2">
          <button data-id="${item.id}" data-action="decrease" class="quantity-button inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-100">-</button>
          <span class="min-w-[2rem] text-center text-sm font-semibold text-slate-900">${item.quantity}</span>
          <button data-id="${item.id}" data-action="increase" class="quantity-button inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-100">+</button>
        </div>
        <div class="text-right">
          <p class="text-sm text-slate-500">Subtotal</p>
          <p class="text-base font-semibold text-slate-950">${formatCurrency(item.price * item.quantity)}</p>
        </div>
      </div>
    </div>
  `).join('');

  cartItemsContainer.querySelectorAll('.remove-item').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.getAttribute('data-id');
      const item = cart.find(item => item.id === id);
      if (!item) return;
      const confirmDelete = confirm(`Hapus ${item.name} dari keranjang?`);
      if (!confirmDelete) return;
      cart = cart.filter(item => item.id !== id);
      saveCart();
      renderCartItems();
      updateCartSummary();
    });
  });

  cartItemsContainer.querySelectorAll('.quantity-button').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.getAttribute('data-id');
      const action = button.getAttribute('data-action');
      const item = cart.find(item => item.id === id);
      if (!item) return;
      if (action === 'increase') {
        item.quantity += 1;
      } else if (action === 'decrease') {
        item.quantity = Math.max(1, item.quantity - 1);
      }
      saveCart();
      renderCartItems();
      updateCartSummary();
    });
  });
}

function openCartDrawer() {
  cartDrawer.classList.remove('hidden');
  renderCartItems();
}

function closeCartDrawer() {
  cartDrawer.classList.add('hidden');
}

function addToCart(product) {
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  saveCart();
  updateCartSummary(true);
  openCartDrawer();
}

document.querySelectorAll('.add-to-cart').forEach(button => {
  button.addEventListener('click', () => {
    const product = {
      id: button.dataset.id,
      name: button.dataset.name,
      price: Number(button.dataset.price),
    };
    addToCart(product);
  });
});

if (cartButton) {
  cartButton.addEventListener('click', openCartDrawer);
}
if (closeCart) {
  closeCart.addEventListener('click', closeCartDrawer);
}
const menuButton = document.getElementById('menuButton');
const menuOverlay = document.getElementById('menuOverlay');
const closeMenuOverlay = document.getElementById('closeMenuOverlay');
const drawerDanaButton = document.getElementById('drawerDanaButton');
const menuDanaButton = document.getElementById('menuDanaButton');
const paymentModal = document.getElementById('paymentModal');
const closePaymentModal = document.getElementById('closePaymentModal');
const gotoStep2 = document.getElementById('gotoStep2');
const backToStep1 = document.getElementById('backToStep1');
const confirmPayment = document.getElementById('confirmPayment');
const closePaymentModalAfter = document.getElementById('closePaymentModalAfter');
const paymentError = document.getElementById('paymentError');
const modalSubtotal = document.getElementById('modalSubtotal');
const modalTotal = document.getElementById('modalTotal');
const invoiceNumber = document.getElementById('invoiceNumber');
const invoiceGateway = document.getElementById('invoiceGateway');
const invoiceItems = document.getElementById('invoiceItems');
const invoiceSubtotal = document.getElementById('invoiceSubtotal');
const invoiceTotal = document.getElementById('invoiceTotal');
const paymentStep1 = document.getElementById('paymentStep1');
const paymentStep2 = document.getElementById('paymentStep2');
const paymentStep3 = document.getElementById('paymentStep3');
const stepIndicator1 = document.getElementById('stepIndicator1');
const stepIndicator2 = document.getElementById('stepIndicator2');
const stepIndicator3 = document.getElementById('stepIndicator3');

function setPaymentStep(step) {
  paymentStep1.classList.toggle('hidden', step !== 1);
  paymentStep2.classList.toggle('hidden', step !== 2);
  paymentStep3.classList.toggle('hidden', step !== 3);

  stepIndicator1.classList.toggle('bg-brand-red/10', step >= 1);
  stepIndicator1.classList.toggle('border-brand-red', step >= 1);
  stepIndicator1.classList.toggle('text-brand-red', step >= 1);
  stepIndicator1.classList.toggle('bg-slate-100', step < 1);

  stepIndicator2.classList.toggle('bg-brand-red/10', step >= 2);
  stepIndicator2.classList.toggle('border-brand-red', step >= 2);
  stepIndicator2.classList.toggle('text-brand-red', step >= 2);
  stepIndicator2.classList.toggle('bg-slate-100', step < 2);

  stepIndicator3.classList.toggle('bg-brand-red/10', step >= 3);
  stepIndicator3.classList.toggle('border-brand-red', step >= 3);
  stepIndicator3.classList.toggle('text-brand-red', step >= 3);
  stepIndicator3.classList.toggle('bg-slate-100', step < 3);
}

function openPaymentModal() {
  if (cart.length === 0) {
    alert('Pastikan keranjang tidak kosong sebelum checkout.');
    return;
  }
  paymentModal.classList.remove('hidden');
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  modalSubtotal.textContent = formatCurrency(subtotal);
  modalTotal.textContent = formatCurrency(subtotal + 25000);
  if (paymentError) {
    paymentError.classList.add('hidden');
  }
  setPaymentStep(1);
}

function closePaymentModalFn() {
  paymentModal.classList.add('hidden');
}

function formatInvoiceNumber() {
  return `INV-${Math.floor(100000 + Math.random() * 900000)}`;
}

function renderInvoice(selectedGateway) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (invoiceNumber) invoiceNumber.textContent = formatInvoiceNumber();
  if (invoiceGateway) invoiceGateway.textContent = selectedGateway;
  if (invoiceSubtotal) invoiceSubtotal.textContent = formatCurrency(subtotal);
  if (invoiceTotal) invoiceTotal.textContent = formatCurrency(subtotal + 25000);
  if (invoiceItems) {
    invoiceItems.innerHTML = cart.map(item => `
      <div class="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
        <div>
          <p class="font-semibold text-slate-950">${item.name}</p>
          <p class="text-xs text-slate-500">${item.quantity} x ${formatCurrency(item.price)}</p>
        </div>
        <p class="font-semibold text-slate-950">${formatCurrency(item.price * item.quantity)}</p>
      </div>
    `).join('');
  }
}

function openDanaCheckout() {
  const paymentGatewayInput = document.querySelector('input[name="paymentGateway"][value="DANA"]');
  if (paymentGatewayInput) paymentGatewayInput.checked = true;
  if (cart.length === 0) {
    alert('Tambahkan item ke keranjang sebelum bayar dengan DANA.');
    return;
  }
  openPaymentModal();
}

if (menuButton && menuOverlay) {
  menuButton.addEventListener('click', () => {
    menuOverlay.classList.remove('hidden');
  });
}
if (closeMenuOverlay && menuOverlay) {
  closeMenuOverlay.addEventListener('click', () => {
    menuOverlay.classList.add('hidden');
  });
}
if (drawerDanaButton) {
  drawerDanaButton.addEventListener('click', openDanaCheckout);
}
if (menuDanaButton) {
  menuDanaButton.addEventListener('click', () => {
    menuOverlay.classList.add('hidden');
    openDanaCheckout();
  });
}
if (checkoutButton) {
  checkoutButton.addEventListener('click', openPaymentModal);
}
if (closePaymentModal) {
  closePaymentModal.addEventListener('click', closePaymentModalFn);
}
if (gotoStep2) {
  gotoStep2.addEventListener('click', () => {
    if (cart.length === 0) {
      if (paymentError) {
        paymentError.classList.remove('hidden');
      }
      return;
    }
    setPaymentStep(2);
  });
}
if (backToStep1) {
  backToStep1.addEventListener('click', () => {
    setPaymentStep(1);
  });
}
if (confirmPayment) {
  confirmPayment.addEventListener('click', () => {
    if (!cart.length) {
      if (paymentError) {
        paymentError.textContent = 'Keranjang kosong. Tambahkan item terlebih dahulu.';
        paymentError.classList.remove('hidden');
      }
      return;
    }
    const selectedGateway = document.querySelector('input[name="paymentGateway"]:checked')?.value || 'Midtrans';
    renderInvoice(selectedGateway);
    localStorage.removeItem('uniqloCart');
    cart = [];
    renderCartItems();
    updateCartSummary();
    setPaymentStep(3);
  });
}
if (closePaymentModalAfter) {
  closePaymentModalAfter.addEventListener('click', () => {
    closePaymentModalFn();
  });
}

renderCartItems();
updateCartSummary();
