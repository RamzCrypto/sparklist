const API_URL = '/api/ideas';
const LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  new: 'New',
  'in-progress': 'In progress',
  done: 'Done',
};

const ideaForm = document.querySelector('#idea-form');
const formTitle = document.querySelector('#form-title');
const formError = document.querySelector('#form-error');
const submitButton = document.querySelector('#submit-button');
const cancelButton = document.querySelector('#cancel-button');
const filterForm = document.querySelector('#filter-form');
const listError = document.querySelector('#list-error');
const listSummary = document.querySelector('#list-summary');
const ideaList = document.querySelector('#idea-list');

let editingId = null;
let latestLoad = 0;
let searchTimer;

async function request(url, options) {
  let response;

  try {
    response = await fetch(url, options);
  } catch {
    throw new Error('Cannot reach the server. Check that it is running and try again.');
  }

  if (response.status === 204) {
    return null;
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.error ?? `Request failed with status ${response.status}`);
  }

  return body;
}

function sendJson(url, method, data) {
  return request(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

function showError(element, message) {
  element.textContent = message;
  element.hidden = false;
}

function hideError(element) {
  element.textContent = '';
  element.hidden = true;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function createButton(text, className, label, onClick) {
  const button = createElement('button', className, text);
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.addEventListener('click', onClick);
  return button;
}

// Text is set with textContent, so ideas can never inject markup into the page.
function renderIdea(idea) {
  const item = createElement('li', 'idea', '');
  const text = createElement('div', 'idea-text', '');
  const actions = createElement('div', 'actions', '');
  const created = new Date(idea.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' });
  const meta = [
    idea.category,
    `${LABELS[idea.priority]} priority`,
    LABELS[idea.status],
    `Added ${created}`,
  ];

  text.append(createElement('h3', '', idea.title));
  if (idea.description) {
    text.append(createElement('p', '', idea.description));
  }
  text.append(createElement('p', 'meta', meta.join(' · ')));

  actions.append(
    createButton('Edit', '', `Edit ${idea.title}`, () => startEditing(idea.id)),
    createButton('Delete', 'danger', `Delete ${idea.title}`, () => deleteIdea(idea)),
  );

  item.append(text, actions);
  return item;
}

async function loadIdeas() {
  latestLoad += 1;
  const currentLoad = latestLoad;
  const params = new URLSearchParams();

  for (const [name, value] of new FormData(filterForm)) {
    if (value.trim()) {
      params.set(name, value.trim());
    }
  }

  try {
    const ideas = await request(`${API_URL}?${params}`);

    // A newer request has started, so this result is out of date.
    if (currentLoad !== latestLoad) {
      return;
    }

    hideError(listError);
    ideaList.replaceChildren(...ideas.map(renderIdea));
    listSummary.textContent = ideas.length
      ? `${ideas.length} ${ideas.length === 1 ? 'idea' : 'ideas'}`
      : 'No ideas found. Add one or change the filters.';
  } catch (err) {
    if (currentLoad === latestLoad) {
      showError(listError, err.message);
      ideaList.replaceChildren();
      listSummary.textContent = '';
    }
  }
}

function resetForm() {
  editingId = null;
  ideaForm.reset();
  hideError(formError);
  formTitle.textContent = 'New idea';
  submitButton.textContent = 'Add idea';
  cancelButton.hidden = true;
}

async function startEditing(id) {
  try {
    const idea = await request(`${API_URL}/${id}`);

    resetForm();
    editingId = id;
    for (const name of ['title', 'description', 'category', 'priority', 'status']) {
      ideaForm.elements[name].value = idea[name];
    }
    formTitle.textContent = 'Edit idea';
    submitButton.textContent = 'Save changes';
    cancelButton.hidden = false;
    ideaForm.elements.title.focus();
  } catch (err) {
    await loadIdeas();
    showError(listError, err.message);
  }
}

async function deleteIdea(idea) {
  if (!window.confirm(`Delete "${idea.title}"?`)) {
    return;
  }

  try {
    await request(`${API_URL}/${idea.id}`, { method: 'DELETE' });
    if (editingId === idea.id) {
      resetForm();
    }
    await loadIdeas();
  } catch (err) {
    await loadIdeas();
    showError(listError, err.message);
  }
}

ideaForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  hideError(formError);
  submitButton.disabled = true;

  const data = Object.fromEntries(new FormData(ideaForm));

  try {
    if (editingId === null) {
      await sendJson(API_URL, 'POST', data);
    } else {
      await sendJson(`${API_URL}/${editingId}`, 'PATCH', data);
    }
    resetForm();
    await loadIdeas();
  } catch (err) {
    showError(formError, err.message);
  } finally {
    submitButton.disabled = false;
  }
});

cancelButton.addEventListener('click', resetForm);

filterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  loadIdeas();
});

// Wait for a short pause in typing before asking the server again.
filterForm.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadIdeas, 200);
});

loadIdeas();
