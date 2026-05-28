(function () {
  const root = document.querySelector('[data-dc-component="product-preorder"]');
  if (!root) return;

  const toggleBtn = root.querySelector('[data-dc-action="toggle"]');
  const toggleIcon = root.querySelector('.dc-preorder__toggle img');

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = root.classList.toggle('dc-preorder--open');

    toggleBtn.textContent = isOpen ? '閉じる' : 'もっと見る';

    if (toggleIcon) {
      toggleIcon.setAttribute(
        'aria-expanded',
        isOpen ? 'true' : 'false'
      );
    }
  });
})();