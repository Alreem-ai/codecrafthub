# The CodeCraftHub learning management system (LMS)

## Overview

CodeCraftHub is a simple personalized learning platform for developers. It is a REST API, built with Node.js and Express, that lets you track the courses you want to learn. Course data is stored in a plain JSON file (`courses.json`), so no database, authentication or user management is needed. The project is designed for learning REST API basics.

## Features

- Add, view, update and delete courses (full CRUD)
- Each course tracks a name, description, target completion date and status
- Status must be one of: `Not Started`, `In Progress`, `Completed`
- IDs (starting from 1) and `created_at` timestamps are generated automatically
- Data is stored in `courses.json`, which is created automatically on first run
- Clear error messages for missing fields, invalid dates or statuses, unknown courses and file errors
- CORS enabled, so a browser-based dashboard can call the API
- Bonus: `GET /api/courses/stats` returns course counts by status

## Installation

1. Install [Node.js](https://nodejs.org/) (version 16 or later).
2. Clone the repository and move into the project folder:

   ```bash
   git clone https://github.com/Alreem-ai/codecrafthub.git
   cd codecrafthub
   ```

3. Install the dependencies:

   ```bash
   npm install
   ```

## Running the application

```bash
npm start
```

The API runs on `http://localhost:5000`. For automatic restarts while developing, use `npm run dev` (requires `nodemon`, installed as a dev dependency).

## API Endpoints

Each course has this structure:

```json
{
  "id": 1,
  "name": "Node.js Basics",
  "description": "Learn Node.js fundamentals and the Express framework",
  "target_date": "2026-12-31",
  "status": "Not Started",
  "created_at": "2026-11-27 18:34:35"
}
```

### 1. Add a Course

`POST /api/courses` — all of `name`, `description`, `target_date` (YYYY-MM-DD) and `status` are required.

```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{"name": "Node.js Basics", "description": "Learn Node.js fundamentals and the Express framework", "target_date": "2026-12-31", "status": "Not Started"}'
```

Returns `201 Created` with the new course.

### 2. Get all courses

`GET /api/courses`

```bash
curl http://localhost:5000/api/courses
```

### 3. Get a specific course

`GET /api/courses/:id`

```bash
curl http://localhost:5000/api/courses/1
```

Returns `404` with `{"error": "Course not found"}` if the ID does not exist.

### 4. Update a course

`PUT /api/courses/:id` — send only the fields you want to change.

```bash
curl -X PUT http://localhost:5000/api/courses/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "In Progress"}'
```

### 5. Delete a course

`DELETE /api/courses/:id`

```bash
curl -X DELETE http://localhost:5000/api/courses/1
```

### Bonus: Course statistics

`GET /api/courses/stats`

```bash
curl http://localhost:5000/api/courses/stats
```

## Testing

Use the curl commands above to test all endpoints. `test_output.txt` contains a full test run, including error cases (missing fields, invalid status, course not found).

## Troubleshooting

- **`EADDRINUSE: address already in use :::5000`** — another process is using port 5000. Stop it, or change `PORT` in `app.js`.
- **`Cannot find module 'express'`** — run `npm install` in the project folder.
- **`Invalid JSON in request body`** — check that your request body is valid JSON and that you sent the `Content-Type: application/json` header.
- **Data looks wrong or the file is corrupted** — stop the server and delete `courses.json`; it will be recreated empty on the next run.

## Project structure

```
codecrafthub/
├── app.js            # Main Express application (all endpoints and helpers)
├── courses.json      # JSON file for data storage (auto-created)
├── package.json      # Node.js dependencies and scripts
├── test_output.txt   # Sample curl test run
└── README.md         # Project documentation
```
