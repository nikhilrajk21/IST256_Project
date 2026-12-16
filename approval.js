const STORAGE_KEY = "psu_academic_ticket_store";

function loadStore() {
   const raw = localStorage.getItem(STORAGE_KEY);
   return raw ? JSON.parse(raw) : { submissions: [] };
}

function saveStore(store) {
   localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function showStatus(msg, type = "info") {
   $("#status").html(`<div class="alert alert-${type} mb-0">${msg}</div>`);
   setTimeout(() => $("#status").empty(), 2500);
}

function renderApprovals() {
   const store = loadStore();
   const tbody = $("#approvalTable tbody").empty();
   const subs = store.submissions || [];

   if (subs.length === 0) {
      tbody.append(`<tr><td colspan="8" class="text-center text-muted">No submissions yet.</td></tr>`);
      $("#jsonPreview").text("[]");
      return;
   }

   subs.forEach((s, i) => {
      const row = $(`
      <tr>
        <td>${s.id}</td>
        <td>${s.name}</td>
        <td>${s.email}</td>
        <td>${s.event}</td>
        <td>${s.participation}</td>
        <td>${s.comments || ""}</td>
        <td>${s.status || "Pending"}</td>
        <td>
          <button class="btn btn-sm btn-success approveBtn" data-index="${i}">Approve</button>
          <button class="btn btn-sm btn-danger rejectBtn" data-index="${i}">Reject</button>
        </td>
      </tr>
    `);
      tbody.append(row);
   });

   $("#jsonPreview").text(JSON.stringify(store.submissions, null, 2));
}

$(function () {
   renderApprovals();

   $("#approvalTable").on("click", ".approveBtn, .rejectBtn", function () {
      const index = $(this).data("index");
      const action = $(this).hasClass("approveBtn") ? "Approved" : "Rejected";

      const store = loadStore();
      store.submissions[index].status = action;
      saveStore(store);
      renderApprovals();
      showStatus(`Submission ${action}!`, action === "Approved" ? "success" : "danger");
   });
});
