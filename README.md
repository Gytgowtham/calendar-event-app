# EventFlow – Calendar Event Management App

A full-stack web application for creating, editing, deleting, and viewing calendar events.

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, Axios, CSS3             |
| Backend   | FastAPI (Python)                  |
| Database  | SQLite (via SQLAlchemy ORM)       |
| API Style | RESTful                           |

---

## Project Structure

```
calendar-app/
├── backend/
│   ├── main.py          # FastAPI app & route handlers
│   ├── database.py      # SQLAlchemy engine & session
│   ├── models.py        # ORM Event model
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── requirements.txt # Python dependencies
│   └── calendar.db      # SQLite database (auto-created)
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js       # Main React component (calendar + CRUD)
│       ├── App.css      # Styles
│       └── index.js     # React entry point
│
├── README.md
└── API_DOCS.md
```

---

## Setup & Run Instructions

### Prerequisites
- Python 3.9+
- Node.js 16+
- npm

---

### Backend Setup

```bash
# 1. Navigate to backend
cd calendar-app/backend

# 2. Create virtual environment
python -m venv venv

# Activate (Linux/Mac)
source venv/bin/activate

# Activate (Windows)
venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Start the FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will run at: **http://localhost:8000**  
API Docs (Swagger UI): **http://localhost:8000/docs**  
ReDoc: **http://localhost:8000/redoc**

---

### Frontend Setup

```bash
# Open a new terminal
cd calendar-app/frontend

# Install dependencies
npm install

# Start React dev server
npm start
```

Frontend will run at: **http://localhost:3000**

---

## Features

- **Monthly calendar view** with event titles shown on their respective dates
- **Create event** by clicking any date cell or the "+ New Event" button
- **Edit event** via the pencil icon on any chip or inside the event detail modal
- **Delete event** via the × icon or the Delete button in the detail view
- **Validation**: Title and Date are required fields
- **Toast notifications** for create / update / delete actions
- **Today** is highlighted in the calendar
- **Responsive design** — works on mobile, tablet, and desktop

---

## Database

SQLite is used for simplicity. The `calendar.db` file is auto-created when the backend starts.  
To switch to PostgreSQL, update `SQLALCHEMY_DATABASE_URL` in `database.py`:

```python
SQLALCHEMY_DATABASE_URL = "postgresql://user:password@localhost/dbname"
```

And install psycopg2:

```bash
pip install psycopg2-binary
```

---

## Notes

- CORS is set to allow all origins (`*`) for local development. Restrict in production.
- The SQLite DB is included in `.gitignore` for clean repo submissions.
