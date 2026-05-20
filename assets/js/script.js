'use strict';

// ---------- Переменные для меню и шапки ----------
const overlay = document.querySelector("[data-overlay]");
const navOpenBtn = document.querySelector("[data-nav-open-btn]");
const navbar = document.querySelector("[data-navbar]");
const navCloseBtn = document.querySelector("[data-nav-close-btn]");
const navLinks = document.querySelectorAll("[data-nav-link]");
const header = document.querySelector("[data-header]");
const goTopBtn = document.querySelector("[data-go-top]");

const navElemArr = [navOpenBtn, navCloseBtn, overlay];

// ---------- Открытие / закрытие мобильного меню ----------
const navToggleEvent = function (elem) {
  for (let i = 0; i < elem.length; i++) {
    elem[i].addEventListener("click", function () {
      navbar.classList.toggle("active");
      overlay.classList.toggle("active");
    });
  }
}
navToggleEvent(navElemArr);

// ---------- Плавная прокрутка с учётом шапки ----------
navLinks.forEach(link => {
  link.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    // Пропускаем ссылки без якоря
    if (!targetId || targetId === '#' || !targetId.startsWith('#')) return;

    e.preventDefault();
    const targetElement = document.querySelector(targetId);
    if (!targetElement) return;

    // Закрываем мобильное меню
    navbar.classList.remove('active');
    overlay.classList.remove('active');

    // Вычисляем отступ: высота шапки + небольшой зазор
    const headerHeight = header.offsetHeight;
    const offset = headerHeight + 10;

    const elementPosition = targetElement.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  });
});

// ---------- Фиксация шапки при скролле ----------
window.addEventListener("scroll", function () {
  if (window.scrollY >= 200) {
    header.classList.add("active");
    goTopBtn.classList.add("active");
  } else {
    header.classList.remove("active");
    goTopBtn.classList.remove("active");
  }
});

// ---------- Весь остальной ваш код (аккордеоны, автокомплит, reveal) ----------
document.addEventListener('DOMContentLoaded', function () {

  // ---------- Состояния ----------
  let packagesExpanded = false;   // для "View All Packages"
  let destExpanded = false;       // для "More destintion"

  // ---------- Элементы ----------
  const destinationInput = document.getElementById('destination');
  const autocompleteList = document.getElementById('autocomplete-list');

  // ---------- Кнопка "View All Packages" ----------
  const viewAllBtn = document.querySelector('#package .btn-primary');
  const hiddenPackages = document.querySelectorAll('.hidden-package');

  function togglePackages(expand) {
    hiddenPackages.forEach(function (item) {
      item.classList.toggle('show', expand);
    });
    if (viewAllBtn) viewAllBtn.textContent = expand ? 'Show Less' : 'View All Packages';
  }

  if (viewAllBtn && hiddenPackages.length > 0) {
    viewAllBtn.addEventListener('click', function () {
      packagesExpanded = !packagesExpanded;
      togglePackages(packagesExpanded);
    });
  }

  // ---------- Кнопка "More destintion" ----------
  const moreDestBtn = document.querySelector('#destination .btn-primary');
  const hiddenDestinations = document.querySelectorAll('.hidden-destination');

  function toggleDestinations(expand) {
    hiddenDestinations.forEach(function (item) {
      item.classList.toggle('show', expand);
    });
    if (moreDestBtn) moreDestBtn.textContent = expand ? 'Show Less' : 'More destintion';
  }

  if (moreDestBtn && hiddenDestinations.length > 0) {
    moreDestBtn.addEventListener('click', function () {
      destExpanded = !destExpanded;
      toggleDestinations(destExpanded);
    });
  }

  // ---------- Сворачивание при клике на Book Now внутри скрытых карточек ----------
  document.addEventListener('click', function (e) {
    if (e.target.closest('.hidden-package .btn-secondary[href="#booking"]')) {
      if (packagesExpanded) {
        packagesExpanded = false;
        togglePackages(false);
      }
    }
    if (e.target.closest('.hidden-destination .btn-secondary[href="#booking"]')) {
      if (destExpanded) {
        destExpanded = false;
        toggleDestinations(false);
      }
    }
  });

  // ---------- Автозаполнение поля "Search for destination" при клике на Book Now ----------
  document.addEventListener('click', function (e) {
    const bookBtn = e.target.closest('.package-card .btn-secondary[href="#booking"]');
    if (!bookBtn) return;

    const packageCard = bookBtn.closest('.package-card');
    const titleElement = packageCard ? packageCard.querySelector('.card-title') : null;
    if (titleElement && destinationInput) {
      destinationInput.value = titleElement.textContent.trim();
      if (autocompleteList) autocompleteList.classList.remove('active');
    }
  });

  // ---------- Reveal-анимация ----------
  const revealItems = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1
  });
  revealItems.forEach(item => revealObserver.observe(item));

  // ---------- Autocomplete для поля "Search for destination" ----------
  const tours = [
    "Experience The Great Holiday On Mountains",
    "Festive Tour To Fairytale Venice",
    "Santorini Island's Weekend Vacation",
    "Paris Romantic Escape",
    "Tokyo Adventure",
    "Bali Serenity",
    "New York City Lights"
  ];

  if (destinationInput && autocompleteList) {

    function renderList(items) {
      autocompleteList.innerHTML = '';
      if (items.length === 0) {
        autocompleteList.classList.remove('active');
        return;
      }
      items.forEach(t => {
        const li = document.createElement('li');
        li.textContent = t;
        li.addEventListener('click', function () {
          destinationInput.value = t;
          autocompleteList.classList.remove('active');
        });
        autocompleteList.appendChild(li);
      });
      autocompleteList.classList.add('active');
    }

    destinationInput.addEventListener('focus', function () {
      if (this.value.trim() === '') {
        renderList(tours);
      }
    });

    destinationInput.addEventListener('input', function () {
      const val = this.value.trim().toLowerCase();
      if (val === '') {
        autocompleteList.classList.remove('active');
        return;
      }
      const filtered = tours.filter(tour => tour.toLowerCase().includes(val));
      renderList(filtered);
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.autocomplete-wrapper')) {
        autocompleteList.classList.remove('active');
      }
    });
  }
});