const navButtons = document.querySelectorAll(".nav-btn");
const sections = document.querySelectorAll(".section-content");

navButtons.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();

  
    navButtons.forEach((b) => b.classList.remove("active"));
    sections.forEach((s) => s.classList.remove("active-section"));


    btn.classList.add("active");
    const targetId = btn.getAttribute("data-target");
    document.getElementById(targetId).classList.add("active-section");
  });
});
