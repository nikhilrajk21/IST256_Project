

const STORAGE_KEY = "psu_academic_ticket_store";


function loadStore() {
   try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { tickets: [], users: [], orders: [], cart: [] };
      const parsed = JSON.parse(raw);
      return {
         tickets: parsed.tickets || [],
         users: parsed.users || [],
         orders: parsed.orders || [],
         cart: parsed.cart || []
      };
   } catch {
      return { tickets: [], users: [], orders: [], cart: [] };
   }
}

function saveStore(store) {
   localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}


function showStatus(msg, type = "info") {
   $("#status").html(`<div class="alert alert-${type} mb-0">${msg}</div>`);
   setTimeout(() => $("#status").empty(), 2500);
}


function renderTickets() {
   const store = loadStore();
   const tbody = $("#productsTable tbody").empty();

   if (!store.tickets || store.tickets.length === 0) {
      tbody.append(`<tr><td colspan="6" class="text-center text-muted">No tickets available</td></tr>`);
      return;
   }

   store.tickets.forEach(t => {
      const row = $(`
      <tr>
        <td>${t.id}</td>
        <td>${t.title}</td>
        <td>${t.category}</td>
        <td class="text-end">$${Number(t.price).toFixed(2)}</td>
        <td class="text-end">${t.qty}</td>
        <td><button class="btn btn-sm btn-outline-success buyBtn" data-id="${t.id}">Add to Cart</button></td>
      </tr>
    `);
      tbody.append(row);
   });
}


function renderCart() {
   const store = loadStore();
   const tbody = $("#cartTable tbody").empty();

   if (!store.cart || store.cart.length === 0) {
      tbody.append(`<tr><td colspan="5" class="text-center text-muted">Cart is empty</td></tr>`);
      $("#cartTotal").text("0.00");
      return;
   }

   store.cart.forEach((c, i) => {
      const row = $(`
      <tr>
        <td>${c.title}</td>
        <td class="text-end">${c.qty}</td>
        <td class="text-end">$${Number(c.price).toFixed(2)}</td>
        <td class="text-end">$${(c.price * c.qty).toFixed(2)}</td>
        <td><button class="btn btn-sm btn-outline-danger removeBtn" data-index="${i}">X</button></td>
      </tr>
    `);
      tbody.append(row);
   });

   const total = store.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
   $("#cartTotal").text(total.toFixed(2));
}


function cartTotal() {
   const store = loadStore();
   return store.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}


$(function () {
   renderTickets();
   renderCart();

   
   $("#productsTable").on("click", ".buyBtn", function () {
      const id = $(this).data("id");
      const store = loadStore();
      const ticket = store.tickets.find(t => t.id === id);
      if (!ticket) return;

      const qtyStr = prompt(`Enter quantity (max ${ticket.qty}):`);
      if (qtyStr === null) return;
      const qty = parseInt(qtyStr, 10);
      if (!Number.isInteger(qty) || qty <= 0 || qty > ticket.qty) {
         showStatus("Invalid quantity.", "danger");
         return;
      }

      ticket.qty -= qty;

      const existing = store.cart.find(c => c.id === id);
      if (existing) existing.qty += qty;
      else store.cart.push({ id, title: ticket.title, qty, price: ticket.price });

      saveStore(store);
      renderTickets();
      renderCart();
      showStatus("Added to cart!", "success");
   });

   
   $("#cartTable").on("click", ".removeBtn", function () {
      const index = $(this).data("index");
      const store = loadStore();
      store.cart.splice(index, 1);
      saveStore(store);
      renderCart();
   });

   
   $("#submitCart").on("click", function () {
      const store = loadStore();
      if (!store.cart || store.cart.length === 0) {
         showStatus("Cart is empty.", "warning");
         return;
      }

      $.Deferred(function (defer) {
         setTimeout(() => {
            const newOrder = {
               id: "ORD-" + Date.now(),
               date: new Date().toLocaleString(),
               items: store.cart,
               total: store.cart.reduce((sum, item) => sum + item.price * item.qty, 0)
            };

            if (!store.orders) store.orders = [];
            store.orders.push(newOrder);
            saveStore(store);

            $("#jsonPreview").text(JSON.stringify(newOrder, null, 2));
            renderCart();
            showStatus("Cart saved successfully (AJAX simulated)!", "success");
            defer.resolve();
         }, 400);
      }).promise();
   });

   $(document).ready(function () {
      $("#submitCart").on("click", function (e) {
         e.preventDefault();

         let cartItems = [];
         $("#cartTable tbody tr").each(function () {
            let title = $(this).find("td:eq(0)").text();
            let qty = parseInt($(this).find("td:eq(1)").text());
            let price = parseFloat($(this).find("td:eq(2)").text());
            cartItems.push({ title, qty, price });
         });

         if (cartItems.length === 0) {
            alert("Your cart is empty. Please add items before submitting.");
            return;
         }

         $("#status").html('<span class="text-info">Submitting cart...</span>');

         $.ajax({
            url: "https://jsonplaceholder.typicode.com/posts", 
            method: "POST",
            data: JSON.stringify(cartItems),
            contentType: "application/json",
            success: function (response) {
               $("#status").html('<span class="text-success">Successfully saved!</span>');

               
               setTimeout(() => {
                  window.location.href = "submission.html";
               }, 1000); 
            },
            error: function () {
               $("#status").html('<span class="text-danger">Error saving cart data. Please try again.</span>');
            }
         });
      });
   });
   
   $("#clearCartBtn").on("click", function () {
      const store = loadStore();
      store.cart = [];
      saveStore(store);
      renderCart();
      showStatus("Cart cleared.", "secondary");
   });
});
