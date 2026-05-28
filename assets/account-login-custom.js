const interval = setInterval(() => {
  const el = document.querySelector(".login__line-wrap .socialplus-login-button-link");
  if (!el) return;

  el.innerHTML = `<img src='https://cdn.shopify.com/s/files/1/0626/1057/1510/files/Vector.svg?v=1668674420'>LINEでかんたんログイン`;
  clearInterval(interval);
}, 100);