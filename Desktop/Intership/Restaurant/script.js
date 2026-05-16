function scrollToSection(id) {
  document.getElementById(id).scrollIntoView({ behavior: "smooth" });
}

const navBtns = document.querySelectorAll(".nav-btn");
navBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    navBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

document.getElementById("reservationForm").addEventListener("submit", (e) => {
  e.preventDefault();
  alert(" Reservation Confirmed! We look forward to serving you at Taste Haven!");
});
