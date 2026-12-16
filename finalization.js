const STORAGE_KEY = "psu_academic_ticket_store";

function loadStore() {
   try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { tickets: [], users: [], orders: [], submissions: [] };
   } catch {
      return { tickets: [], users: [], orders: [], submissions: [] };
   }
}

function showStatus(msg, type = "info") {
   $("#status").html(`<div class="alert alert-${type} mb-0">${msg}</div>`);
   setTimeout(() => $("#status").empty(), 2500);
}

function populateEvents() {
   const store = loadStore();
   const $event = $("#event");
   $event.empty().append(`<option value="">Choose...</option>`);
   store.tickets.forEach(t =>
      $event.append(`<option value="${t.title}">${t.title} (${t.category})</option>`)
   );
}

function goToApproval() {
   setTimeout(() => {
      window.location.href = "approval.html";
   }, 1200); 
}

$(function () {
   populateEvents();

   $("#finalizeForm").on("submit", function (e) {
      e.preventDefault();

      const name = $("#name").val().trim();
      const email = $("#email").val().trim();
      const event = $("#event").val().trim();
      const participation = $("input[name='participation']:checked").val();
      const comments = $("#comments").val().trim();

      if (!name || !email.endsWith("@psu.edu") || !event || !participation) {
         showStatus("Please complete all required fields with a valid PSU email.", "danger");
         return;
      }

      const submission = {
         id: "SUB-" + Date.now(),
         name, email, event, participation, comments,
         status: "Pending",
         submitted: new Date().toLocaleString()
      };

      $.Deferred(function (defer) {
         setTimeout(() => {
            const store = loadStore();
            if (!store.submissions) store.submissions = [];
            store.submissions.push(submission);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(store));

            $("#jsonPreview").text(JSON.stringify(submission, null, 2));
            showStatus("Submission saved successfully (AJAX simulated).", "success");

            
            goToApproval();

            defer.resolve();
         }, 600);
      }).promise();
   });WEBVIEW
CONSOLE


   $("form").on("reset", function () {
      $("#jsonPreview").empty();
      showStatus("Form cleared.", "secondary");
   });
});