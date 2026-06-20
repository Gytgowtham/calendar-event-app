# EventFlow – API Documentation

Base URL: `http://localhost:8000`

Interactive Swagger UI: `http://localhost:8000/docs`

---

## Endpoints

### GET /
Health check.

**Response 200:**
```json
{ "message": "Calendar Event API is running", "docs": "/docs" }
```

---

### GET /events
Retrieve all events, sorted by date ascending.

**Response 200:**
```json
[
  {
    "id": 1,
    "title": "Team Standup",
    "description": "Daily sync with the team",
    "date": "2026-05-15"
  }
]
```

---

### GET /events/{event_id}
Retrieve a single event by ID.

**Path Param:** `event_id` (integer)

**Response 200:**
```json
{
  "id": 1,
  "title": "Team Standup",
  "description": "Daily sync with the team",
  "date": "2026-05-15"
}
```

**Response 404:**
```json
{ "detail": "Event not found" }
```

---

### POST /events
Create a new event.

**Request Body:**
```json
{
  "title": "Team Standup",       // required, string
  "description": "Daily sync",   // optional, string
  "date": "2026-05-15"           // required, YYYY-MM-DD
}
```

**Response 201:**
```json
{
  "id": 2,
  "title": "Team Standup",
  "description": "Daily sync",
  "date": "2026-05-15"
}
```

**Response 422:** Validation error (missing title or date)

---

### PUT /events/{event_id}
Update an existing event (partial updates supported).

**Path Param:** `event_id` (integer)

**Request Body (all fields optional):**
```json
{
  "title": "Updated Title",
  "description": "New description",
  "date": "2026-06-01"
}
```

**Response 200:**
```json
{
  "id": 2,
  "title": "Updated Title",
  "description": "New description",
  "date": "2026-06-01"
}
```

**Response 404:**
```json
{ "detail": "Event not found" }
```

---

### DELETE /events/{event_id}
Delete an event by ID.

**Path Param:** `event_id` (integer)

**Response 200:**
```json
{ "message": "Event 2 deleted successfully" }
```

**Response 404:**
```json
{ "detail": "Event not found" }
```

---

## Event Schema

| Field       | Type    | Required | Description              |
|-------------|---------|----------|--------------------------|
| id          | integer | auto     | Primary key              |
| title       | string  | yes      | Max 255 chars            |
| description | string  | no       | Free text, can be null   |
| date        | date    | yes      | ISO format: YYYY-MM-DD   |

---

## Error Format

All errors follow FastAPI's standard format:

```json
{
  "detail": "Error message here"
}
```

Validation errors return HTTP 422 with field-level details.
