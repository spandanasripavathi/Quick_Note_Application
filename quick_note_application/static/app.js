const noteInput = document.getElementById("noteInput");
const saveButton = document.getElementById("saveButton");
const charCount = document.getElementById("charCount");
const statusMessage = document.getElementById("statusMessage");
const notesGrid = document.getElementById("notesGrid");
const noteCount = document.getElementById("noteCount");
const sideCount = document.getElementById("sideCount");
const searchInput = document.getElementById("searchInput");

let allNotes = [];

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString([], {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  });
}

function renderNotes() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = allNotes.filter(note => note.content.toLowerCase().includes(query));

  noteCount.textContent = allNotes.length;
  sideCount.textContent = allNotes.length;

  if (filtered.length === 0) {
    notesGrid.innerHTML = query
      ? `<div class="empty-state"><div class="empty-icon">⌕</div><strong>No matching notes</strong>Try another search term.</div>`
      : `<div class="empty-state"><div class="empty-icon">✎</div><strong>Your page is ready for a first note</strong>Write something above and save it here.</div>`;
    return;
  }

  notesGrid.innerHTML = "";
  filtered.forEach(note => {
    const card = document.createElement("article");
    card.className = "note-card";

    const top = document.createElement("div");
    top.className = "note-top";
    const date = document.createElement("span");
    date.className = "note-date";
    date.textContent = formatDate(note.created_at);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", "Delete note");
    deleteButton.title = "Delete note";
    deleteButton.textContent = "×";
    deleteButton.addEventListener("click", () => deleteNote(note.id));

    const content = document.createElement("div");
    content.className = "note-content";
    content.textContent = note.content;

    const bottom = document.createElement("div");
    bottom.className = "note-bottom";
    const dot = document.createElement("span");
    dot.className = "note-dot";
    bottom.append(dot, document.createTextNode("Saved to your workspace"));

    top.append(date, deleteButton);
    card.append(top, content, bottom);
    notesGrid.append(card);
  });
}

async function loadNotes() {
  try {
    const response = await fetch("/api/notes");
    if (!response.ok) throw new Error("Could not load notes.");
    allNotes = await response.json();
    renderNotes();
  } catch (error) {
    notesGrid.innerHTML = `<div class="empty-state"><strong>Couldn't load your notes</strong>Check that the Python server is running, then refresh.</div>`;
  }
}

async function saveNote() {
  const content = noteInput.value.trim();
  if (!content) {
    showStatus("Write a note before saving.", true);
    noteInput.focus();
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";
  try {
    const response = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to save note.");

    allNotes.unshift(result);
    noteInput.value = "";
    charCount.textContent = "0";
    searchInput.value = "";
    renderNotes();
    showStatus("Your note has been saved successfully.");
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    saveButton.disabled = false;
    saveButton.innerHTML = '<span>＋</span> Save note <span class="button-arrow">→</span>';
  }
}

async function deleteNote(id) {
  if (!window.confirm("Delete this note? This action cannot be undone.")) return;
  try {
    const response = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to delete note.");
    allNotes = allNotes.filter(note => note.id !== id);
    renderNotes();
    showStatus("Note deleted.");
  } catch (error) {
    showStatus(error.message, true);
  }
}

noteInput.addEventListener("input", () => {
  charCount.textContent = noteInput.value.length;
});
saveButton.addEventListener("click", saveNote);
searchInput.addEventListener("input", renderNotes);
noteInput.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") saveNote();
});
document.getElementById("allNotesNav").addEventListener("click", () => {
  searchInput.value = "";
  renderNotes();
});

loadNotes();
