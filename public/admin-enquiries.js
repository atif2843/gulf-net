const root = document.getElementById("enquiries-root");
const endpoint = "/api/admin/enquiries";
const limit = 5000;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

async function request(url, options) {
  let response;
  try {
    response = await fetch(url, { credentials: "same-origin", ...options });
  } catch {
    throw new Error("Network error. Check your connection and try again.");
  }
  if (response.status === 401) {
    window.location.assign("/admin/login");
    throw new Error("Redirecting to sign in.");
  }
  let data = null;
  try {
    data = await response.json();
  } catch {}
  if (!response.ok) throw new Error(data?.error?.message || "Enquiries are temporarily unavailable.");
  return data;
}

function showError(message, retry) {
  const box = el("div", "error-panel");
  box.append(el("p", "", message));
  const button = el("button", "retry-button", "Retry");
  button.type = "button";
  button.addEventListener("click", retry);
  box.append(button);
  root.replaceChildren(box);
}

function statusPill(status) {
  return el("span", "status-pill enquiry-" + status, status === "replied" ? "Replied" : "New");
}

async function loadList() {
  root.replaceChildren(el("div", "loading-panel", "Loading enquiries..."));
  try {
    const { enquiries } = await request(endpoint);
    if (!enquiries.length) {
      root.replaceChildren(el("div", "empty-state", "No enquiries yet. New contact form submissions will appear here."));
      return;
    }
    const table = el("table", "report-table");
    const head = el("tr");
    for (const label of ["Name", "Company", "Service", "Status", "Received"]) head.append(el("th", "", label));
    const thead = el("thead");
    thead.append(head);
    table.append(thead);
    const body = el("tbody");
    for (const item of enquiries) {
      const row = el("tr");
      const nameCell = el("td");
      const open = el("button", "link-button", item.name);
      open.type = "button";
      open.addEventListener("click", () => loadDetail(item.id));
      nameCell.append(open);
      const statusCell = el("td");
      statusCell.append(statusPill(item.status));
      row.append(nameCell, el("td", "", item.company || "—"), el("td", "", item.service || "—"), statusCell, el("td", "", formatDate(item.createdAt)));
      body.append(row);
    }
    table.append(body);
    const wrap = el("div", "table-wrap");
    wrap.append(table);
    const panel = el("section", "panel");
    const header = el("div", "panel-header");
    header.append(el("h2", "", "Contact form submissions"));
    panel.append(header, wrap);
    root.replaceChildren(panel);
  } catch (error) {
    showError(error.message, loadList);
  }
}

async function loadDetail(id) {
  root.replaceChildren(el("div", "loading-panel", "Loading enquiry..."));
  try {
    const { enquiry } = await request(endpoint + "?id=" + encodeURIComponent(id));
    renderDetail(enquiry);
  } catch (error) {
    showError(error.message, () => loadDetail(id));
  }
}

function renderDetail(enquiry) {
  const back = el("button", "link-button", "← All enquiries");
  back.type = "button";
  back.addEventListener("click", loadList);

  const panel = el("section", "panel enquiry-detail");
  const header = el("div", "panel-header");
  header.append(el("h2", "", enquiry.name), statusPill(enquiry.status));
  const meta = el("dl", "enquiry-meta");
  const mailLink = el("a", "", enquiry.email);
  mailLink.href = "mailto:" + enquiry.email;
  for (const [label, value] of [["Email", mailLink], ["Phone", enquiry.phone || "—"], ["Company", enquiry.company || "—"], ["Service", enquiry.service || "—"], ["Received", formatDate(enquiry.createdAt)]]) {
    const item = el("div");
    const dd = el("dd");
    dd.append(value);
    item.append(el("dt", "", label), dd);
    meta.append(item);
  }
  panel.append(header, meta, el("h3", "", "Message"), el("p", "enquiry-message", enquiry.message));

  if (enquiry.replies.length) {
    panel.append(el("h3", "", "Replies"));
    for (const reply of enquiry.replies) {
      const card = el("div", "enquiry-reply");
      card.append(el("div", "enquiry-reply-meta", reply.adminEmail + " · " + formatDate(reply.createdAt)), el("p", "enquiry-message", reply.body));
      panel.append(card);
    }
  }

  const form = el("form", "enquiry-form");
  const label = el("label", "", "Reply to " + enquiry.name);
  label.htmlFor = "reply-body";
  const textarea = el("textarea");
  textarea.id = "reply-body";
  textarea.maxLength = limit;
  textarea.rows = 7;
  textarea.required = true;
  const note = el("p", "enquiry-note", "Sent from info@gulf-net.com to " + enquiry.email + ". Replies come back to info@gulf-net.com.");
  const feedback = el("p", "enquiry-feedback");
  feedback.setAttribute("role", "status");
  const submit = el("button", "", "Send reply");
  submit.type = "submit";
  form.append(label, textarea, note, feedback, submit);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = textarea.value.trim();
    if (!message) {
      feedback.textContent = "Write a reply first.";
      return;
    }
    submit.disabled = true;
    feedback.textContent = "Sending...";
    try {
      const result = await request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: enquiry.id, message }),
      });
      if (result.recorded === false) {
        feedback.textContent = "Reply sent, but it could not be saved to the history.";
        submit.disabled = false;
        return;
      }
      await loadDetail(enquiry.id);
    } catch (error) {
      feedback.textContent = error.message;
      submit.disabled = false;
    }
  });
  panel.append(form);
  root.replaceChildren(back, panel);
}

if (root) loadList();
