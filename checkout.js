const summary = document.getElementById("orderSummary");
const totalDisplay = document.getElementById("checkoutTotal");
const form = document.getElementById("checkoutForm");
const message = document.getElementById("checkoutMessage");

const cart = JSON.parse(localStorage.getItem("icbFoodCart")) || [];

function showOrder() {
  if (cart.length === 0) {
    summary.innerHTML = "<p>Your cart is empty. Please add meals first.</p>";
    totalDisplay.textContent = "0";
    form.style.display = "none";
    return;
  }

  let total = 0;

  summary.innerHTML = cart.map(item => {
    const subtotal = item.price * item.quantity;
    total += subtotal;

    return `
      <p>${item.name} × ${item.quantity}
      — KSh ${subtotal.toLocaleString()}</p>
    `;
  }).join("");

  totalDisplay.textContent = total.toLocaleString();
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();

  if (cart.length === 0) {
    message.textContent = "Your cart is empty.";
    return;
  }

  if (name.length < 3) {
    message.textContent = "Please enter your full name.";
    return;
  }

  if (!/^(?:\+254|254|0)7\d{8}$/.test(phone)) {
    message.textContent = "Enter a valid Kenyan mobile number.";
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const order = {
    reference: "ICB-" + Date.now(),
    customerName: name,
    phone: phone,
    items: cart,
    total: total,
    date: new Date().toLocaleString()
  };

  const orders = JSON.parse(
    localStorage.getItem("icbFoodOrders")
  ) || [];

  orders.push(order);

  localStorage.setItem("icbFoodOrders", JSON.stringify(orders));
  localStorage.removeItem("icbFoodCart");

  message.textContent =
    "Order placed successfully! Reference: " + order.reference;

  form.reset();
  form.style.display = "none";
  summary.innerHTML = "<p>Thank you for ordering with ICB Food Menu!</p>";
  totalDisplay.textContent = "0";
});

showOrder();
