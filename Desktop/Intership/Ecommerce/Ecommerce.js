
const recommendations = {
  1: [
    { name: "Blue Jeans", price: "$500.00", img: "https://th.bing.com/th/id/OIP.GDJzQuKVjRhy63snggvHMwHaWY?w=115&h=350&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3",innerWidth:"100px",outerHeight:"200px" },
    { name: "Sneakers", price: "$1000.00", img: "https://th.bing.com/th/id/OIP.kfue_mOZa6cCUGFm592DJgHaHa?w=186&h=186&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3",innerHeight:"40px",innerWidth:"20px" },
    { name: "Cap", price: "$50.00", img: "https://th.bing.com/th/id/OIP.o35JyNp1V3LVwqoZB0d7YwHaHa?w=203&h=203&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3" }
  ],
  2: [
    { name: "Wireless Mouse", price: "$1600.00", img: "https://th.bing.com/th/id/OIP.BxejG9az1TyJM6CkRRXCBgHaHa?w=186&h=186&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3" },
    { name: "Laptop Bag", price: "$12000.00", img: "https://th.bing.com/th/id/OIP.Mw1H5HkGEmcQg9-qjBNNYQHaGj?w=222&h=197&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3" },
    { name: "USB Keyboard", price: "$400.00", img: "https://th.bing.com/th/id/OIP.CidGgM9V4aH60M8OZYHKEwHaHa?w=164&h=180&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3" }
  ],
  3: [
    { name: "Sports Watch", price: "$45.00", img: "https://th.bing.com/th/id/OIP.w-M35_vzYIgYaprWOlRlfwHaHa?w=227&h=220&c=7&r=0&o=7&cb=12&dpr=1.5&pid=1.7&rm=3" },
    { name: "Fitness Band", price: "$35.00", img: "https://th.bing.com/th/id/OIP.4JmlUiFIfnn2pnp-92-QfwHaJg?w=134&h=180&c=7&r=0&o=7&cb=12&dpr=1.5&pid=1.7&rm=3" },
    { name: "Running Shoes", price: "$60.00", img: "https://tse2.mm.bing.net/th/id/OIP.YyjluFVDa19ryJu26o7vgAHaJp?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3" ,innerHeight:"300px",outerHeight:"200px",innerWidth:"1000px",outerWidth:"20px" }
  ]
};

const viewButtons = document.querySelectorAll(".view-btn");
const recommendGrid = document.getElementById("recommend-grid");

viewButtons.forEach(button => {
  button.addEventListener("click", () => {
    const productId = button.parentElement.getAttribute("data-product");
    showRecommendations(productId);
  });
});
function showRecommendations(productId) {
  recommendGrid.innerHTML = ""; 

  recommendations[productId].forEach(item => {
    const card = document.createElement("div");
    card.classList.add("recommend-card");
    card.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <h4>${item.name}</h4>
      <p>${item.price}</p>
    `;
    recommendGrid.appendChild(card);
  });
}
