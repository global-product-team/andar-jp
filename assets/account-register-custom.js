let lineInterval = setInterval(() => {
  lineButtonFn();
  if (document.querySelector(".lineBtmWrap .socialplus-login-button-link")) {
    clearInterval(lineInterval);
  }
}, 100);

function lineButtonFn() {
  if (document.querySelector(".lineBtmWrap .socialplus-login-button-link")) {
    document.querySelector(
      ".lineBtmWrap .socialplus-login-button-link"
    ).innerHTML = `<img src='https://cdn.shopify.com/s/files/1/0626/1057/1510/files/Vector.svg?v=1668674420'>LINEで簡単会員登録`;
    clearInterval(lineInterval);
  }
}

document.querySelector(".nmRegisterBtn").addEventListener("click", () => {
  document.querySelector(".formCotainer").style.display = "block";
  document.querySelector(".nmRegisterBtn").style.display = "none";
});

document.addEventListener("DOMContentLoaded", function () {
  const formRegisterEl = document.getElementById("customer-register-form");

  formRegisterEl.addEventListener("submit", function (event) {
    if (localStorage.getItem("new24h")) {
      localStorage.setItem("new24h_success", "/");
      localStorage.removeItem("new24h");
    }
  });
});
