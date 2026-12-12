const ticketStatuses = ["Open", "In progress", "Resolved"];
const ticketStorageKey = "mansi-portfolio-support-demo-v1";

const initialTickets = () => ({
  nextId: 1043,
  tickets: [{
    id: 1042,
    title: "Export button is unavailable",
    description: "The export button is missing from the sample reports page.",
    status: "In progress",
    history: [
      { text: "Ticket created with status Open.", at: "2026-12-12T04:42:00Z" },
      { text: "Status changed from Open to In progress.", at: "2026-12-12T04:48:00Z" },
    ],
  }],
});

function readTickets() {
  try {
    const data = JSON.parse(localStorage.getItem(ticketStorageKey));
    if (Number.isInteger(data?.nextId) && data.tickets?.length &&
        data.tickets.every(ticket => Number.isInteger(ticket.id) &&
          ticketStatuses.includes(ticket.status) && Array.isArray(ticket.history))) {
      return data;
    }
  } catch {
    // Use the samples if storage is unavailable or contains an invalid record.
  }
  return initialTickets();
}

const ticketLabel = (id) => `TKT-${id}`;
const ticketDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function mountTicketDemo(root) {
  root.innerHTML = `
    <div class="ticket-demo-grid">
      <form class="ticket-panel ticket-create" aria-labelledby="ticket-create-heading">
        <h5 id="ticket-create-heading">Create a ticket</h5>
        <label for="ticket-subject">Subject</label>
        <input id="ticket-subject" name="subject" required maxlength="90" placeholder="Example: Can’t open the report">
        <label for="ticket-description">Description (optional)</label>
        <textarea id="ticket-description" name="description" maxlength="400" rows="3" placeholder="Describe a fictional issue"></textarea>
        <button type="submit">Create ticket</button>
      </form>
      <div class="ticket-panel" aria-labelledby="ticket-track-heading">
        <h5 id="ticket-track-heading">Track a ticket</h5>
        <label for="ticket-queue">Tickets</label>
        <select id="ticket-queue"></select>
        <div class="ticket-record">
          <p class="ticket-record-title"></p>
          <p class="ticket-record-description"></p>
        </div>
        <form class="ticket-update">
          <label for="ticket-status">Status</label>
          <div class="ticket-status-actions">
            <select id="ticket-status"></select>
            <button type="submit" disabled>Update status</button>
          </div>
        </form>
        <strong class="ticket-history-label" id="ticket-history-heading">Activity history</strong>
        <ol class="ticket-history" aria-labelledby="ticket-history-heading"></ol>
      </div>
    </div>
    <div class="ticket-demo-footer">
      <p class="ticket-feedback" role="status"></p>
      <div class="ticket-reset">
        <button type="button" aria-describedby="ticket-reset-note">Reset demo</button>
        <small id="ticket-reset-note">Clears your demo tickets and restores the sample.</small>
      </div>
    </div>`;

  const create = root.querySelector(".ticket-create");
  const update = root.querySelector(".ticket-update");
  const subject = root.querySelector("#ticket-subject");
  const description = root.querySelector("#ticket-description");
  const queue = root.querySelector("#ticket-queue");
  const status = root.querySelector("#ticket-status");
  const updateButton = update.querySelector("button");
  const recordTitle = root.querySelector(".ticket-record-title");
  const recordDescription = root.querySelector(".ticket-record-description");
  const history = root.querySelector(".ticket-history");
  const feedback = root.querySelector(".ticket-feedback");
  const reset = root.querySelector(".ticket-reset button");
  let state = readTickets();
  let activeId = state.tickets[0].id;

  status.replaceChildren(...ticketStatuses.map(value => new Option(value, value)));

  function selectedTicket() {
    return state.tickets.find(ticket => ticket.id === activeId) || state.tickets[0];
  }

  function render() {
    const selected = selectedTicket();
    queue.replaceChildren(...state.tickets.map(ticket =>
      new Option(`${ticketLabel(ticket.id)} · ${ticket.title}`, String(ticket.id))));
    queue.value = String(selected.id);
    recordTitle.textContent = selected.title;
    recordDescription.textContent = selected.description;
    status.value = selected.status;
    updateButton.disabled = true;
    history.replaceChildren(...selected.history.map(event => {
      const item = document.createElement("li");
      const time = document.createElement("time");
      const date = new Date(event.at);
      item.textContent = event.text;
      if (!Number.isNaN(date.getTime())) {
        time.dateTime = event.at;
        time.textContent = ticketDate.format(date);
        item.append(time);
      }
      return item;
    }));
  }

  function save(message) {
    render();
    try {
      localStorage.setItem(ticketStorageKey, JSON.stringify(state));
      feedback.textContent = message;
    } catch {
      feedback.textContent = `${message} This browser can only keep changes until you leave the page.`;
    }
  }

  create.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = subject.value.trim();
    if (!title) {
      subject.setCustomValidity("Enter a subject for the sample ticket.");
      subject.reportValidity();
      return;
    }
    activeId = state.nextId++;
    state.tickets.unshift({
      id: activeId, title, description: description.value.trim(), status: "Open",
      history: [{ text: "Ticket created with status Open.", at: new Date().toISOString() }],
    });
    create.reset();
    save(`${ticketLabel(activeId)} created.`);
  });
  subject.addEventListener("input", () => subject.setCustomValidity(""));

  queue.addEventListener("change", () => {
    activeId = Number(queue.value);
    render();
  });
  status.addEventListener("change", () => {
    updateButton.disabled = status.value === selectedTicket().status;
  });
  update.addEventListener("submit", (event) => {
    event.preventDefault();
    const ticket = selectedTicket();
    const nextStatus = status.value;
    if (!ticketStatuses.includes(nextStatus) || nextStatus === ticket.status) return;
    ticket.history.push({ text: `Status changed from ${ticket.status} to ${nextStatus}.`, at: new Date().toISOString() });
    ticket.status = nextStatus;
    save(`${ticketLabel(ticket.id)} updated to ${nextStatus}.`);
  });
  reset.addEventListener("click", () => {
    state = initialTickets();
    activeId = state.tickets[0].id;
    create.reset();
    subject.setCustomValidity("");
    save("Demo reset. The original sample ticket has been restored.");
  });
  window.addEventListener("storage", (event) => {
    if (event.key === ticketStorageKey) {
      state = readTickets();
      activeId = selectedTicket().id;
      render();
    }
  });

  render();
}

document.querySelectorAll("[data-ticket-demo]").forEach(mountTicketDemo);
