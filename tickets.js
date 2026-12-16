const STORAGE_KEY = "psu_academic_ticket_store";

function showStatus(msg, type = "danger") {
   $("#status").html(`<div class="alert alert-${type} mb-0" role="alert">${msg}</div>`);
   setTimeout(() => $("#status").empty(), 2200);
}
function loadStore() {
   try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { tickets: [], users: [], orders: [] };
      const parsed = JSON.parse(raw);
      return { tickets: parsed.tickets || [], users: parsed.users || [], orders: parsed.orders || [] };
   } catch {
      return { tickets: [], users: [], orders: [] };
   }
}
function saveStore(store) {
   localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
   render();
}
function render() {
   const store = loadStore();
   const tbody = $("#ticketsTable tbody").empty();
   store.tickets.forEach(t => {
      const tr = $(`
      <tr>
        <td>${t.id}</td>
        <td>${t.title}</td>
        <td>${t.category}</td>
        <td>${t.uom}</td>
        <td class="text-end">$${Number(t.price).toFixed(2)}</td>
        <td class="text-end">${Number(t.qty)}</td>
        <td>${t.eventdate || ""}</td>
        <td>${t.info || ""}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary me-1 editBtn" data-id="${t.id}">Edit</button>
          <button class="btn btn-sm btn-outline-success me-1 buyBtn" data-id="${t.id}">Buy</button>
          <button class="btn btn-sm btn-outline-danger delBtn" data-id="${t.id}">Del</button>
        </td>
      </tr>
    `);
      tbody.append(tr);
   });
   $("#jsonPreview").text(JSON.stringify(store, null, 2));
}
function setFieldState(sel, ok) {
   const $el = $(sel);
   $el.toggleClass('is-invalid', !ok);
   $el.toggleClass('is-valid', ok);
}

function validate(f) {
   const errors = [];
   const okId = !!f.id.trim(); setFieldState('#id', okId); if (!okId) errors.push('Ticket ID is required.');
   const okTitle = !!f.title.trim(); setFieldState('#title', okTitle); if (!okTitle) errors.push('Event Title is required.');
   const okCat = !!f.category.trim(); setFieldState('#category', okCat); if (!okCat) errors.push('Category is required.');
   const okUom = !!f.uom.trim(); setFieldState('#uom', okUom); if (!okUom) errors.push('Unit of Measure is required.');

   const priceNum = Number(f.price);
   const okPrice = Number.isFinite(priceNum) && priceNum >= 0;
   setFieldState('#price', okPrice); if (!okPrice) errors.push('Price must be a non-negative number.');

   const qtyNum = Number(f.qty);
   const okQty = Number.isInteger(qtyNum) && qtyNum >= 0;
   setFieldState('#qty', okQty); if (!okQty) errors.push('Quantity must be a whole number ≥ 0.');

   return errors;
}

$('#ticketForm input, #ticketForm select').on('input change', () => {
   validate({
      id: $('#id').val(), title: $('#title').val(), category: $('#category').val(),
      uom: $('#uom').val(), price: $('#price').val(), qty: $('#qty').val()
   });
});

function upsertTicket(f) {
   const store = loadStore();
   const i = store.tickets.findIndex(x => x.id === f.id);
   const ticket = {
      id: f.id, title: f.title, category: f.category, uom: f.uom,
      price: Number(f.price), qty: Number(f.qty),
      eventdate: f.eventdate || "", info: f.info || ""
   };
   if (i >= 0) store.tickets[i] = ticket; else store.tickets.push(ticket);
   saveStore(store);
}
function deleteTicket(id) {
   const store = loadStore();
   store.tickets = store.tickets.filter(x => x.id !== id);
   saveStore(store);
}
function fillForm(t) {
   $("#id").val(t.id);
   $("#title").val(t.title);
   $("#category").val(t.category);
   $("#uom").val(t.uom);
   $("#price").val(t.price);
   $("#qty").val(t.qty);
   $("#eventdate").val(t.eventdate || "");
   $("#info").val(t.info || "");
}
function resetForm() { $("#ticketForm")[0].reset(); }

$(function () {
   const firstRun = !localStorage.getItem(STORAGE_KEY);
   if (firstRun) {
      saveStore({
         tickets: [
            {
               id: "TIX-ACAD-1001", title: "Data Science Workshop", category: "Workshop",
               uom: "Per Ticket", price: 10.00, qty: 40, eventdate: "2025-11-02", info: "Westgate E202"
            },
            {
               id: "TIX-ACAD-2001", title: "IST Club Kickoff", category: "Club Event",
               uom: "Per Ticket", price: 0.00, qty: 120, eventdate: "2025-10-20", info: "Thomas 100"
            }
         ],
         users: [],
         orders: []
      });
   } else {
      render();
   }

   $("#ticketForm").on("submit", function (e) {
      e.preventDefault();
      const f = {
         id: $("#id").val(),
         title: $("#title").val(),
         category: $("#category").val(),
         uom: $("#uom").val(),
         price: $("#price").val(),
         qty: $("#qty").val(),
         eventdate: $("#eventdate").val(),
         info: $("#info").val()
      };
      const errs = validate(f);
      if (errs.length) { showStatus(errs.join("<br>"), "danger"); return; }
      upsertTicket(f);
      showStatus("Saved successfully.", "success");
   });

   $("#resetBtn").on("click", () => { resetForm(); showStatus("Form cleared.", "secondary"); });

   $("#deleteBtn").on("click", () => {
      const id = $("#id").val().trim();
      if (!id) { showStatus("Enter an ID to delete.", "warning"); return; }
      deleteTicket(id);
      resetForm();
      showStatus("Deleted (if existed).", "success");
   });

   $("#ticketsTable").on("click", ".editBtn", function () {
      const id = $(this).data("id");
      const t = loadStore().tickets.find(x => x.id === id);
      if (t) { fillForm(t); $("html,body").animate({ scrollTop: 0 }, 200); }
   });

   $("#ticketsTable").on("click", ".delBtn", function () {
      const id = $(this).data("id");
      deleteTicket(id);
      if ($("#id").val().trim() === String(id)) resetForm();
      showStatus("Deleted.", "success");
   });

   $("#ticketsTable").on("click", ".buyBtn", function () {
      const id = $(this).data("id");
      const store = loadStore();
      const t = store.tickets.find(x => x.id === id);
      if (!t) return;

      const qtyStr = prompt(`Buy how many tickets for "${t.title}"? Available: ${t.qty}`);
      if (qtyStr === null) return;
      const buyQty = Number(qtyStr);
      if (!Number.isInteger(buyQty) || buyQty <= 0) { showStatus("Enter a whole number > 0.", "warning"); return; }
      if (buyQty > t.qty) { showStatus("Not enough quantity available.", "danger"); return; }

      t.qty -= buyQty;

      
      if (!store.cart) store.cart = [];

      const existing = store.cart.find(c => c.id === t.id);
      if (existing) {
         existing.qty += buyQty;
      } else {
         store.cart.push({
            id: t.id,
            title: t.title,
            qty: buyQty,
            price: t.price
         });
      }

      saveStore(store);
      showStatus("Added to cart!", "success");

   });

   $("#search").on("input", function () {
      const q = $(this).val().toLowerCase();
      $("#ticketsTable tbody tr").each(function () {
         const tds = $(this).find("td");
         const id = $(tds[0]).text().toLowerCase();
         const title = $(tds[1]).text().toLowerCase();
         const cat = $(tds[2]).text().toLowerCase();
         $(this).toggle(id.includes(q) || title.includes(q) || cat.includes(q));
      });
   });


   $("#search").on("input", function () {
      const q = $(this).val().toLowerCase();

      $("#ticketsTable tbody tr").each(function () {
         const $row = $(this);
         const text = $row.text().toLowerCase();
         const match = text.includes(q);
         $row.toggle(match);

         $row.find("td").each(function () {
            const cellText = $(this).text();
            if (!q) {
               $(this).html(cellText);
            } else {
               const regex = new RegExp(`(${q})`, "ig");
               const newHtml = cellText.replace(regex, `<mark>$1</mark>`);
               $(this).html(newHtml);
            }
         });
      });
   });
});
