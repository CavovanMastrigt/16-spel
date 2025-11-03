// menu.js - keyboard navigation for main menu + navbar
document.addEventListener("DOMContentLoaded", () => {
  const menuItems = Array.from(document.querySelectorAll(".menu-item"));
  const navItems = Array.from(document.querySelectorAll("#navbar .nav-item"));
  const navbar = document.getElementById("navbar");

  let menuIndex = 0;
  let navIndex = 0;
  let inNavbar = false;

  // set initial selection classes
  function refresh() {
    menuItems.forEach((el, i) => el.classList.toggle("selected", i === menuIndex && !inNavbar));
    navItems.forEach((el, i) => el.classList.toggle("selected", i === navIndex && inNavbar));
    navbar.setAttribute("aria-hidden", !inNavbar);
  }
  refresh();

  // Open/close navbar
  function openNavbar(open = true) {
    inNavbar = !!open;
    navbar.classList.toggle("visible", inNavbar);
    if (inNavbar) {
      navIndex = 0;
    }
    refresh();
  }

  // Activate currently selected element
  function activate() {
    if (inNavbar) {
      const href = navItems[navIndex].dataset.href;
      if (href) window.location.href = href;
    } else {
      const link = menuItems[menuIndex].dataset.action;
      if (link) window.location.href = link;
    }
  }

  // Key handling
  document.addEventListener("keydown", (e) => {
    const key = e.key;
    switch (key) {
      case "ArrowLeft":
        if (inNavbar) navIndex = (navIndex - 1 + navItems.length) % navItems.length;
        else menuIndex = (menuIndex - 1 + menuItems.length) % menuItems.length;
        refresh();
        e.preventDefault();
        break;
      case "ArrowRight":
        if (inNavbar) navIndex = (navIndex + 1) % navItems.length;
        else menuIndex = (menuIndex + 1) % menuItems.length;
        refresh();
        e.preventDefault();
        break;
      case "ArrowUp":
        if (!inNavbar) openNavbar(true);
        e.preventDefault();
        break;
      case "ArrowDown":
        if (inNavbar) openNavbar(false);
        e.preventDefault();
        break;
      case "Enter":
      case " ":
        activate();
        e.preventDefault();
        break;
      default:
        break;
    }
  });

  // Allow click as fallback (kept for testing)
  menuItems.forEach((mi, i) => mi.addEventListener("click", () => { menuIndex = i; refresh(); activate(); }));
  navItems.forEach((ni, i) => ni.addEventListener("click", () => { navIndex = i; openNavbar(false); window.location.href = ni.dataset.href; }));
});
