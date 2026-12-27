import * as ideasModel from '../models/ideasModel.js';

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['new', 'in-progress', 'done'];
const MAX_LENGTHS = { title: 120, description: 1000, category: 40 };

function isFilled(value) {
  return typeof value === 'string' && value.trim() !== '';
}

// Returns { error } or { filters, limit } with only the filters that were sent.
function parseListQuery(query) {
  const filters = {};

  for (const name of ['search', 'category', 'priority', 'status']) {
    const value = query[name];

    if (value === undefined || value === '') {
      continue;
    }
    if (typeof value !== 'string') {
      return { error: `Query parameter "${name}" must be a single value` };
    }
    filters[name] = value;
  }

  if (filters.priority && !PRIORITIES.includes(filters.priority)) {
    return { error: `Query parameter "priority" must be one of: ${PRIORITIES.join(', ')}` };
  }
  if (filters.status && !STATUSES.includes(filters.status)) {
    return { error: `Query parameter "status" must be one of: ${STATUSES.join(', ')}` };
  }

  if (query.limit === undefined || query.limit === '') {
    return { filters };
  }

  const limit = Number(query.limit);

  if (typeof query.limit !== 'string' || !Number.isSafeInteger(limit) || limit <= 0) {
    return { error: 'Query parameter "limit" must be a positive integer' };
  }

  return { filters, limit };
}

// Returns { error } or { data } with trimmed values for the fields that were sent.
function parseIdeaBody(body, { partial }) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object' };
  }

  const data = {};

  if (body.title !== undefined || !partial) {
    if (!isFilled(body.title)) {
      return { error: 'Field "title" is required and must be a non-empty string' };
    }
    data.title = body.title.trim();
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      return { error: 'Field "description" must be a string' };
    }
    data.description = body.description.trim();
  }

  if (body.category !== undefined) {
    if (!isFilled(body.category)) {
      return { error: 'Field "category" must be a non-empty string' };
    }
    data.category = body.category.trim();
  }

  if (body.priority !== undefined) {
    if (!PRIORITIES.includes(body.priority)) {
      return { error: `Field "priority" must be one of: ${PRIORITIES.join(', ')}` };
    }
    data.priority = body.priority;
  }

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) {
      return { error: `Field "status" must be one of: ${STATUSES.join(', ')}` };
    }
    data.status = body.status;
  }

  for (const [field, max] of Object.entries(MAX_LENGTHS)) {
    if (data[field] !== undefined && data[field].length > max) {
      return { error: `Field "${field}" must be at most ${max} characters` };
    }
  }

  if (Object.keys(data).length === 0) {
    return { error: 'Provide at least one field: title, description, category, priority or status' };
  }

  return { data };
}

function sendIdeaNotFound(res, id) {
  return res.status(404).json({ error: `Idea with id ${id} not found` });
}

export function list(req, res, next) {
  try {
    const { error, filters, limit } = parseListQuery(req.query);

    if (error) {
      return res.status(400).json({ error });
    }

    return res.status(200).json(ideasModel.getAll(filters).slice(0, limit));
  } catch (err) {
    return next(err);
  }
}

export function getById(req, res, next) {
  try {
    const idea = ideasModel.getById(req.itemId);

    if (!idea) {
      return sendIdeaNotFound(res, req.itemId);
    }

    return res.status(200).json(idea);
  } catch (err) {
    return next(err);
  }
}

export function create(req, res, next) {
  try {
    const { error, data } = parseIdeaBody(req.body ?? null, { partial: false });

    if (error) {
      return res.status(400).json({ error });
    }

    return res.status(201).json(ideasModel.create(data));
  } catch (err) {
    return next(err);
  }
}

export function update(req, res, next) {
  try {
    const { error, data } = parseIdeaBody(req.body ?? null, { partial: true });

    if (error) {
      return res.status(400).json({ error });
    }

    const idea = ideasModel.update(req.itemId, data);

    if (!idea) {
      return sendIdeaNotFound(res, req.itemId);
    }

    return res.status(200).json(idea);
  } catch (err) {
    return next(err);
  }
}

export function remove(req, res, next) {
  try {
    if (!ideasModel.remove(req.itemId)) {
      return sendIdeaNotFound(res, req.itemId);
    }

    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
}
