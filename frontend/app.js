const API_URL = 'http://localhost:7210/api/notes';

// DOM Elements
const noteForm = document.getElementById('note-form');
const noteTitle = document.getElementById('note-title');
const noteContent = document.getElementById('note-content');
const notesContainer = document.getElementById('notes-container');

// Modal Elements
const modalOverlay = document.getElementById('note-modal-overlay');
const openModalBtn = document.getElementById('open-add-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const modalTitleEl = document.getElementById('modal-title');
const submitBtnSpan = noteForm.querySelector('button span');

// State
let editingNoteId = null;

// Initialize
document.addEventListener('DOMContentLoaded', fetchNotes);

/* --- Modal Logic --- */
function openModal(isEdit = false) {
  modalOverlay.classList.remove('hidden');

  // Prevent background scrolling when modal is open
  document.body.style.overflow = 'hidden';

  if (!isEdit) {
    editingNoteId = null;
    noteForm.reset();
    modalTitleEl.textContent = 'Add New Note';
    submitBtnSpan.textContent = 'Save Note';
  }

  // Autofocus the title input
  setTimeout(() => noteTitle.focus(), 100);
}

function closeModal() {
  modalOverlay.classList.add('hidden');
  document.body.style.overflow = ''; // Restore scrolling

  noteForm.reset();
  editingNoteId = null;
}

// Event Listeners for Modal
openModalBtn.addEventListener('click', () => openModal(false));

closeModalBtn.addEventListener('click', closeModal);

modalOverlay.addEventListener('click', (e) => {
  // If user clicks on the dark overlay (outside the card), close modal
  if (e.target === modalOverlay) {
    closeModal();
  }
});
/* -------------------- */


// Handle Form Submission
noteForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = noteTitle.value.trim();
  const content = noteContent.value.trim();

  if (!title || !content) return;

  if (editingNoteId) {
    await updateNote(editingNoteId, { title, content });
  } else {
    await createNote({ title, content });
  }

  // Once completely saved, hide the modal entirely!
  closeModal();
});

// Fetch all notes
async function fetchNotes() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Failed to fetch');
    const notes = await response.json();
    renderNotes(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    notesContainer.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; color: var(--danger-color);">Failed to connect to backend server. Make sure it is running!</div>';
  }
}

// Create a note
async function createNote(note) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(note)
    });
    if (response.ok) {
      await fetchNotes();
    }
  } catch (error) {
    console.error('Error creating note:', error);
    alert('Failed to save note');
  }
}

// Update a note
async function updateNote(id, note) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(note)
    });
    if (response.ok) {
      await fetchNotes();
    }
  } catch (error) {
    console.error('Error updating note:', error);
    alert('Failed to update note');
  }
}

// Delete a note
async function deleteNote(id) {
  if (!confirm('Are you sure you want to delete this note?')) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    if (response.ok) {
      await fetchNotes();
    }
  } catch (error) {
    console.error('Error deleting note:', error);
    alert('Failed to delete note');
  }
}

// Edit note helper
window.editNote = function (id, title, content) {
  // 1. Open the modal first
  openModal(true);

  // 2. Set as editing mode and update title/button
  editingNoteId = id;
  modalTitleEl.textContent = 'Edit Note';
  submitBtnSpan.textContent = 'Update Note';

  // 3. Decode the escaped HTML back to regular text for the inputs
  const txt1 = document.createElement("textarea");
  txt1.innerHTML = title;
  const txt2 = document.createElement("textarea");
  txt2.innerHTML = content;

  noteTitle.value = txt1.value;
  noteContent.value = txt2.value;
}

window.deleteNote = deleteNote; // Expose to global scope for the inline onclick handler

// Render notes to UI
function renderNotes(notes) {
  notesContainer.innerHTML = '';

  if (notes.length === 0) {
    notesContainer.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted); background: var(--card-bg-light); border-radius: 20px; border: 1px dashed var(--card-border);">
        <p>No notes have been added yet.</p>
        <p>Click the "<strong>+ Create Note</strong>" button to begin.</p>
      </div>`;
    return;
  }

  notes.forEach((note, index) => {
    const date = new Date(note.createdAt).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });

    const noteEl = document.createElement('div');
    noteEl.className = 'glass-card note-card';
    noteEl.style.animation = `popIn 0.5s ease-out ${index % 10 * 0.1}s both`;

    // Safely escape data to avoid XSS before inserting to DOM
    const safeTitle = escapeHTML(note.title);
    const safeContent = escapeHTML(note.content);

    // For JS calls, we need to escape quotes dynamically
    const argTitle = safeTitle.replace(/'/g, "\\'").replace(/"/g, '&quot;');
    const argContent = safeContent.replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/\n/g, '\\n');

    noteEl.innerHTML = `
      <div class="note-header">
        <h3 class="note-title">${safeTitle}</h3>
        <span class="note-date">${date}</span>
      </div>
      <div class="note-content">${safeContent}</div>
      <div class="note-actions">
        <!-- clicking Edit triggers window.editNote helper -->
        <button class="action-btn edit" onclick="editNote('${note._id}', '${argTitle}', '${argContent}')">Edit</button>
        <!-- clicking Delete triggers window.deleteNote helper -->
        <button class="action-btn delete" onclick="deleteNote('${note._id}')">Delete</button>
      </div>
    `;

    notesContainer.appendChild(noteEl);
  });
}

// Basic HTML Escaper
function escapeHTML(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
