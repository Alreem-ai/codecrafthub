// CodeCraftHub - a simple personalized learning platform API
// Node.js + Express, with course data stored in a JSON file (no database)

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;
const DATA_FILE = path.join(__dirname, 'courses.json');
const VALID_STATUSES = ['Not Started', 'In Progress', 'Completed'];

app.use(express.json());

// Enable CORS so a browser-based frontend (the dashboard) can call this API
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// Helper function to load courses from the JSON file
// The file is created automatically if it does not exist
function loadCourses() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]');
      return [];
    }
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return data.trim() ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Error reading courses file:', err.message);
    return null;
  }
}

// Helper function to save courses to the JSON file
function saveCourses(courses) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(courses, null, 2));
    return true;
  } catch (err) {
    console.error('Error writing courses file:', err.message);
    return false;
  }
}

// Helper function to generate the next course ID (starting from 1)
function getNextId(courses) {
  return courses.length === 0 ? 1 : Math.max(...courses.map((c) => c.id)) + 1;
}

// Helper function to check a date string is a real date in YYYY-MM-DD format
function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Helper function to format the current time as YYYY-MM-DD HH:MM:SS
function timestamp() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

// Validate course fields; when partial is true only the fields provided are checked
function validateCourse(body, partial = false) {
  const errors = [];
  const required = ['name', 'description', 'target_date', 'status'];

  if (!partial) {
    const missing = required.filter((f) => body[f] === undefined || body[f] === null || String(body[f]).trim() === '');
    if (missing.length > 0) {
      errors.push(`Missing required fields: ${missing.join(', ')}`);
    }
  }
  if (body.target_date !== undefined && !isValidDate(body.target_date)) {
    errors.push('Invalid target_date. Use the format YYYY-MM-DD');
  }
  if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
    errors.push(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
  }
  return errors;
}

// POST /api/courses - Add a new course
app.post('/api/courses', (req, res) => {
  const errors = validateCourse(req.body || {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join('; ') });
  }

  const courses = loadCourses();
  if (courses === null) {
    return res.status(500).json({ error: 'Failed to read courses data' });
  }

  const { name, description, target_date, status } = req.body;
  const newCourse = {
    id: getNextId(courses),
    name: name.trim(),
    description: description.trim(),
    target_date,
    status,
    created_at: timestamp()
  };

  courses.push(newCourse);
  if (saveCourses(courses)) {
    return res.status(201).json({ message: 'Course added successfully', course: newCourse });
  }
  return res.status(500).json({ error: 'Failed to save course' });
});

// GET /api/courses/stats - Get statistics about courses (optional challenge)
app.get('/api/courses/stats', (req, res) => {
  const courses = loadCourses();
  if (courses === null) {
    return res.status(500).json({ error: 'Failed to read courses data' });
  }
  const by_status = {};
  VALID_STATUSES.forEach((s) => {
    by_status[s] = courses.filter((c) => c.status === s).length;
  });
  return res.json({ total_courses: courses.length, by_status });
});

// GET /api/courses - Get all courses
app.get('/api/courses', (req, res) => {
  const courses = loadCourses();
  if (courses === null) {
    return res.status(500).json({ error: 'Failed to read courses data' });
  }
  return res.json(courses);
});

// GET /api/courses/:id - Get a specific course
app.get('/api/courses/:id', (req, res) => {
  const courses = loadCourses();
  if (courses === null) {
    return res.status(500).json({ error: 'Failed to read courses data' });
  }
  const course = courses.find((c) => c.id === parseInt(req.params.id, 10));
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }
  return res.json(course);
});

// PUT /api/courses/:id - Update a course
app.put('/api/courses/:id', (req, res) => {
  const courses = loadCourses();
  if (courses === null) {
    return res.status(500).json({ error: 'Failed to read courses data' });
  }
  const index = courses.findIndex((c) => c.id === parseInt(req.params.id, 10));
  if (index === -1) {
    return res.status(404).json({ error: 'Course not found' });
  }

  const errors = validateCourse(req.body || {}, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join('; ') });
  }

  const allowed = ['name', 'description', 'target_date', 'status'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) {
      courses[index][field] = req.body[field];
    }
  });

  if (saveCourses(courses)) {
    return res.json({ message: 'Course updated successfully', course: courses[index] });
  }
  return res.status(500).json({ error: 'Failed to save changes' });
});

// DELETE /api/courses/:id - Delete a course
app.delete('/api/courses/:id', (req, res) => {
  const courses = loadCourses();
  if (courses === null) {
    return res.status(500).json({ error: 'Failed to read courses data' });
  }
  const index = courses.findIndex((c) => c.id === parseInt(req.params.id, 10));
  if (index === -1) {
    return res.status(404).json({ error: 'Course not found' });
  }

  const [deleted] = courses.splice(index, 1);
  if (saveCourses(courses)) {
    return res.json({ message: 'Course deleted successfully', course: deleted });
  }
  return res.status(500).json({ error: 'Failed to save changes' });
});

// Handle invalid JSON in request bodies
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  return res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`CodeCraftHub API is running on http://localhost:${PORT}`);
  console.log(`Courses are stored in ${DATA_FILE}`);
});
