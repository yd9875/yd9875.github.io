/*
 * Handles mobile nav
 */

function toggleMobileNavState(event) {
  const isOpen = document.body.classList.toggle("nav--active");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
}

/*
 * Initializes burger functionality
 */

function initBurger() {
  const burger = document.querySelector(".burger");
  burger.addEventListener("click", toggleMobileNavState);
}

initBurger();
