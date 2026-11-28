const details = document.getElementById("successDetails");

const orders = JSON.parse(
  localStorage.getItem("icbFoodOrders")
) || [];

const latestOrder = orders[orders.length - 1];

if (!latestOrder) {
  details.innerHTML = `
    <p>No recent order was found.</p>
    <a href="index.html">Return to menu</a>
  `;
} else {
  details.innerHTML = `
    <h3>Order Details</h3>
    <p><strong>Reference:</strong> ${latestOrder.reference}</p>
    <p><strong>Customer:</strong> ${latestOrder.customerName}</p>
    <p><strong>Phone:</strong> ${latestOrder.phone}</p>
    <h4>Items Ordered</h4>
    ${latestOrder.items.map(item => `
      <p>${item.name} × ${item.quantity}</p>
    `).join("")}
    <h3>Total Paid: KSh ${latestOrder.total.toLocaleString()}</h3>
    <p><strong>Date:</strong> ${latestOrder.date}</p>
  `;
}
