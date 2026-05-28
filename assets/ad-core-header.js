/* =====================================================
   PC ALL MENU
===================================================== */

// 카테고리 데이터 (기존 로직 유지)
const category = document.querySelectorAll(".category");
const bigCategory = document.querySelectorAll(".data .bigcate");
const menuData = [];

for (let i = 0; i < bigCategory.length; i++) {
  menuData.push(category[i]);
}

let allMenuCategoryOpen = false;
let allMenuContainer = null;

// 열기
function allMenuOpen() {
  if (!allMenuContainer) return;
  allMenuContainer.classList.add("open");
  document.querySelector(".allMenuOpen")?.style.setProperty("display", "none");
  document.querySelector(".allMenuClose")?.style.setProperty("display", "block");
  // document.body.classList.add("noscroll");
  allMenuCategoryOpen = true;
}

// 닫기
function allMenuClose() {
  if (!allMenuContainer) return;
  allMenuContainer.classList.remove("open");
  document.querySelector(".allMenuOpen")?.style.setProperty("display", "block");
  document.querySelector(".allMenuClose")?.style.setProperty("display", "none");
  // document.body.classList.remove("noscroll");
  allMenuCategoryOpen = false;
}

// 토글
function toggleAllMenu() {
  allMenuCategoryOpen ? allMenuClose() : allMenuOpen();
}

// 버튼 바인딩
function bindAllMenuToggle() {
  const toggleBtn = document.querySelector(".js-all-menu-toggle");
  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", (e) => {
    e.preventDefault();
    toggleAllMenu();
  });
}

// 검색 / 장바구니 클릭 시 닫기
function bindAllMenuAutoClose() {
  document
    .querySelector(".header__icon--search.mo_hidden")
    ?.addEventListener("click", allMenuClose);

  document
    .querySelector(".header__icon--cart")
    ?.addEventListener("click", allMenuClose);
}

// 리사이즈 시 닫기
function bindAllMenuResize() {
  window.addEventListener("resize", () => {
    if (window.innerWidth < 1024) {
      allMenuClose();
    }
  });
}

/* =====================================================
   SEARCH (PC / MOBILE)
===================================================== */

function initSearchTrigger() {
  const headerIconSearch = document.querySelector(".header__icon--search");
  if (!headerIconSearch) return;

  headerIconSearch.addEventListener("click", (e) => {
    e.stopPropagation();
    document.querySelector(".btn-search")?.click();
  });
}

/* =====================================================
   PC ONLY MENU FILTER
===================================================== */

function pcOnlyCheck() {
  const menuItems = document.querySelectorAll(".menu__item");

  if (menuItems.length > 0 && window.innerWidth < 769) {
    menuItems.forEach((menuItem) => {
      const pcOnlyElements = menuItem.querySelectorAll(".pc-only");
      if (pcOnlyElements.length > 0) {
        menuItem.style.display = "none";
      }
    });
  }
}

/* =====================================================
   MOBILE DRAWER MENU
===================================================== */

function initMobileDrawerMenu() {
  const hamBtn = document.querySelector(".js-menu-drawer-trigger");
  if (!hamBtn) return;

  hamBtn.addEventListener("click", () => {
    const defaultOpenMenu = document.querySelector(".pc_hidden .defaultOpen");

    if (defaultOpenMenu) {
      const controller1 = defaultOpenMenu.parentElement.parentElement.parentElement;
      const controller2 = defaultOpenMenu.parentElement.parentElement;
      controller1.classList.add("is-open");
      controller1.setAttribute("open", "");
      controller2.setAttribute("aria-expanded", "true");
    }

    // 2depth 애니메이션
    document
      .querySelectorAll('#menuDrawer details[data-level="1"]')
      .forEach((elem) => {
        elem.addEventListener("click", () => {
          if (!elem.classList.contains("menu-open")) {
            elem.classList.add("menu-open");
          }
        });
      });

    document
      .querySelectorAll(".menu__item-wrapper")
      .forEach((elem) => {
        const beforeLink = elem.querySelector(".menu-dropdown__before");
        const menuLink1 = elem.querySelector('details[data-level="1"]');

        if (beforeLink && menuLink1) {
          beforeLink.addEventListener("click", () => {
            menuLink1.classList.remove("menu-open");
          });
        }
      });
  });
}

/* =====================================================
   MOBILE HEADER SLIDE
===================================================== */

function initMobileHeaderSlide() {
  const moreBtn = document.querySelector(".moreBtn");
  const subHeader = document.querySelector(".subHeader");
  const dropdown = document.querySelector(".subHeader .dropdown");
  const dropdownList = document.querySelector(".subHeader .dropdown ul");

  if (!moreBtn || !subHeader || !dropdown || !dropdownList) return;

  moreBtn.addEventListener("click", () => {
    subHeader.classList.toggle("open");

    if (subHeader.classList.contains("open")) {
      setTimeout(() => {
        dropdown.style.height = dropdownList.offsetHeight + 15 + "px";
      }, 110);
    } else {
      dropdown.style.height = "0px";
    }
  });
}

// 현재 메뉴 pick 처리
function setCurrentMenuPick() {
  document.querySelectorAll(".menu-link a").forEach((elem) => {
    if (window.location.href.split("?")[0] === elem.href) {
      elem.classList.add("pick");

      const container = elem.closest(".menu");
      if (container) {
        const scrollLeft =
          elem.parentNode.offsetLeft -
          container.offsetWidth / 2 +
          elem.parentNode.offsetWidth;
        container.scrollLeft = scrollLeft;
      }
    }
  });

  const collectionSubMenu = document.querySelector(".subHeader .menu");
  const pickMenu = document.querySelector(".subHeader .menu .menu-link .pick");

  if (collectionSubMenu && pickMenu) {
    collectionSubMenu.scrollTo(pickMenu.offsetLeft - 155, 0);
  }
}

/* =====================================================
   INIT (HEADER SECTION 대응)
===================================================== */

function initHeader() {
  allMenuContainer = document.querySelector(".allMenu");

  bindAllMenuToggle();
  bindAllMenuAutoClose();
  bindAllMenuResize();

  initSearchTrigger();
  initMobileDrawerMenu();
  initMobileHeaderSlide();

  setTimeout(pcOnlyCheck, 2000);
  setCurrentMenuPick();
}

function allMenuHoverFeature(){
  const oneDepthItems = document.querySelectorAll(".allMenu > div > ul > li > .one-depth");

  oneDepthItems.forEach((menu) => {
    const parentLi = menu.closest("li");

    menu.addEventListener("mouseenter", () => {
      removeAllActive();
      parentLi.classList.add("active");
    });
  });

  function removeAllActive() {
    document.querySelectorAll(".allMenu li.active").forEach(el => {
      el.classList.remove("active");
    });
  }
}

function moDrawerAccFeature() {
  const drawer = document.querySelector('#menuDrawer');
  if (!drawer) return;

  const triggers = drawer.querySelectorAll('.drawer__wrapper .header__nav .main__menu .menu__link-lv1');
  const submenus = drawer.querySelectorAll('.menu__link-lv2__box');

  triggers.forEach(trigger => {
    trigger.addEventListener('click', function (e) {
      const submenu = this.nextElementSibling;

      if (!submenu || !submenu.classList.contains('menu__link-lv2__box')) return;

      const isOpen = submenu.style.maxHeight;

      submenus.forEach(el => {
        el.style.maxHeight = null;
      });

      triggers.forEach(el => el.classList.remove('active'));

      if (!isOpen) {
        submenu.style.maxHeight = submenu.scrollHeight + 'px';
        this.classList.add('active');
      }
    });
  });
}

function moDrawerToggle() {
  const drawerTriggerEl = document.querySelector("header .js-menu-drawer-trigger");
  const drawerCloseBtn = document.querySelector(".js-menu-drawer-btn-close");

  drawerTriggerEl.addEventListener("click", () => {
    const isActive = drawerTriggerEl.classList.contains("active");

    // 이미 active 상태면 → close 버튼 클릭
    if (isActive) {
      setTimeout(() => {
        drawerCloseBtn?.click();
        drawerTriggerEl.classList.remove("active");
      }, 0)
      return;
    }

    // active 아니면 → 열기
    drawerTriggerEl.classList.add("active");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
});
document.addEventListener("shopify:section:load", initHeader);
document.addEventListener("DOMContentLoaded", () => {
  allMenuHoverFeature();
  moDrawerAccFeature();
  moDrawerToggle();
});
