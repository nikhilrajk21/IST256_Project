const STORAGE_KEY = "psu_academic_ticket_store";
const $ = (id) => document.getElementById(id);

function showStatus(msg, type = "danger") {
   $("status").innerHTML = `<div class="alert alert-${type} mb-0" role="alert">${msg}</div>`;
}
function validEmail(v) {
   const basic = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
   return basic && v.toLowerCase().endsWith("@psu.edu");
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
}

$("signupForm").addEventListener("submit", (e) => {
   e.preventDefault();

   const name = $("name").value.trim();
   const age = parseInt($("age").value, 10);
   const email = $("email").value.trim();
   const address = $("address").value.trim();
   const phone = $("phone").value.trim();

   const errors = [];
   if (!name) errors.push("Name is required.");
   if (!Number.isFinite(age) || age < 1) errors.push("Age must be a positive number.");
   if (!validEmail(email)) errors.push("A valid @psu.edu email is required.");
   if (!address) errors.push("Address is required.");

   const preview = $("jsonPreview");
   if (errors.length) {
      preview.classList.add("d-none");
      showStatus(errors.join("<br>"), "danger");
      return;
   }

   const user = { name, age, email, address, ...(phone && { phone }) };

   const store = loadStore();
   store.users.push(user);
   saveStore(store);

   preview.textContent = JSON.stringify(store, null, 2);
   preview.classList.remove("d-none");

   showStatus("Success! Account saved to tickets.json store (local).", "success");
});

$("resetBtn").addEventListener("click", () => {
   $("signupForm").reset();
   $("jsonPreview").classList.add("d-none");
   showStatus("Form cleared.", "secondary");
});
