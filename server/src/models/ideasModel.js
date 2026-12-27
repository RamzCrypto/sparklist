const EDITABLE_FIELDS = ['title', 'description', 'category', 'priority', 'status'];

let ideas = [
  {
    id: 1,
    title: 'Weekly meal planner',
    description: 'Pick five dinners on Sunday and generate one shopping list for the week.',
    category: 'product',
    priority: 'high',
    status: 'in-progress',
    createdAt: '2026-12-02T08:15:00.000Z',
  },
  {
    id: 2,
    title: 'Neighborhood tool library',
    description: 'Let neighbors lend drills, ladders and other tools they rarely use.',
    category: 'community',
    priority: 'medium',
    status: 'new',
    createdAt: '2026-12-05T17:40:00.000Z',
  },
  {
    id: 3,
    title: 'Learn basic bookbinding',
    description: 'Start with a simple stitched notebook made from leftover paper.',
    category: 'personal',
    priority: 'low',
    status: 'new',
    createdAt: '2026-12-09T19:05:00.000Z',
  },
  {
    id: 4,
    title: 'Shorter onboarding emails',
    description: 'Replace the five-part welcome series with two emails and a checklist.',
    category: 'work',
    priority: 'high',
    status: 'done',
    createdAt: '2026-12-11T10:30:00.000Z',
  },
  {
    id: 5,
    title: 'Podcast about first jobs',
    description: 'Ten-minute interviews about what people learned in their first job.',
    category: 'content',
    priority: 'medium',
    status: 'new',
    createdAt: '2026-12-16T14:20:00.000Z',
  },
  {
    id: 6,
    title: 'Quiet hours for team chat',
    description: 'Mute non-urgent notifications every morning until 11:00.',
    category: 'work',
    priority: 'medium',
    status: 'in-progress',
    createdAt: '2026-12-20T09:00:00.000Z',
  },
];

let nextId = 7;

function pickEditable(data) {
  return Object.fromEntries(
    EDITABLE_FIELDS.filter((field) => data[field] !== undefined).map((field) => [field, data[field]]),
  );
}

// Supported filters: category, priority, status (exact match) and search (title or description).
export function getAll(filters = {}) {
  const { category, priority, status, search } = filters;
  const term = search ? String(search).trim().toLowerCase() : '';

  return ideas.filter(
    (idea) =>
      (!category || idea.category === category) &&
      (!priority || idea.priority === priority) &&
      (!status || idea.status === status) &&
      (!term ||
        idea.title.toLowerCase().includes(term) ||
        idea.description.toLowerCase().includes(term)),
  );
}

export function getById(id) {
  return ideas.find((idea) => idea.id === id) ?? null;
}

export function create(data) {
  const idea = {
    id: nextId,
    title: '',
    description: '',
    category: 'personal',
    priority: 'medium',
    status: 'new',
    ...pickEditable(data),
    createdAt: new Date().toISOString(),
  };

  nextId += 1;
  ideas.push(idea);
  return idea;
}

// Returns the updated idea, or null when the id does not exist.
export function update(id, data) {
  const index = ideas.findIndex((idea) => idea.id === id);

  if (index === -1) {
    return null;
  }

  ideas[index] = { ...ideas[index], ...pickEditable(data) };
  return ideas[index];
}

// Returns true when an idea was deleted, or false when the id does not exist.
export function remove(id) {
  const countBefore = ideas.length;
  ideas = ideas.filter((idea) => idea.id !== id);
  return ideas.length < countBefore;
}
