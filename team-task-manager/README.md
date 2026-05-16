# Team Task Manager

A simple full-stack team productivity app built with **React (Vite)**, **Django REST Framework**, **JWT auth**, and **MySQL**. Designed with a clean minimal UI and Railway-friendly deployment.

## Features

- **Authentication**: Signup, login, logout, JWT tokens, protected routes
- **Roles**: `ADMIN` and `MEMBER`
- **Dashboard**: Total, completed, pending, and overdue task stats
- **Projects**: Create, view, search by title (admin creates)
- **Tasks**: CRUD, assign members, status updates, priorities, deadlines
- **Timer**: Members start a countdown based on admin-set estimated time

## Project Structure

```
team-task-manager/
├── backend/          # Django + DRF API
└── frontend/         # React + Vite SPA
```

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React, Vite, React Router, Axios    |
| Backend  | Django, DRF, SimpleJWT              |
| Database | MySQL                               |
| Deploy   | Railway (backend), Vercel/Railway (frontend) |

---

## Local Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- MySQL 8+

### 1. MySQL Database

Create a database:

```sql
CREATE DATABASE team_task_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'taskuser'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON team_task_manager.* TO 'taskuser'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Backend

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
```

Copy environment file and edit values:

```bash
cp .env.example .env
```

Example `.env`:

```env
SECRET_KEY=your-local-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=mysql://taskuser:your_password@localhost:3306/team_task_manager
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Run migrations and start server:

```bash
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser   # optional, for Django admin
python manage.py runserver
```

API runs at: `http://localhost:8000/api/`

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Set in `.env`:

```env
VITE_API_URL=http://localhost:8000/api
```

Start dev server:

```bash
npm run dev
```

App runs at: `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | `/api/auth/signup/`         | Register new user        |
| POST   | `/api/auth/login/`          | Get JWT tokens           |
| POST   | `/api/auth/logout/`         | Logout                   |
| GET    | `/api/auth/profile/`        | Current user profile     |
| GET    | `/api/auth/members/`        | List members (for assign)|
| GET    | `/api/dashboard/stats/`     | Dashboard statistics     |
| GET/POST | `/api/projects/`          | List / create projects   |
| GET/PUT/DELETE | `/api/projects/{id}/` | Project CRUD       |
| GET/POST | `/api/tasks/`             | List / create tasks      |
| PATCH  | `/api/tasks/{id}/`          | Update task              |
| DELETE | `/api/tasks/{id}/`          | Delete task (admin)      |

### Auth Header

```
Authorization: Bearer <access_token>
```

---

## Roles & Permissions

| Action              | Admin | Member |
|---------------------|-------|--------|
| Create project      | ✅    | ❌     |
| Create task         | ✅    | ❌     |
| Assign tasks        | ✅    | ❌     |
| View all tasks      | ✅    | ❌ (own only) |
| Update task status  | ✅    | ✅ (own tasks) |
| Use countdown timer | ❌    | ✅ (own tasks) |

---

## Timer Feature

1. Admin sets **estimated time in hours** when creating a task (stored as minutes in DB).
2. Member clicks **Start Task** on an assigned task.
3. A countdown runs using `useEffect` + `setInterval`.
4. Shows **time remaining** or **Overdue** when expired.
5. Timer state persists in `localStorage` per task.

---

## Deploy to Railway (Backend)

### 1. Create Railway project

1. Go to [railway.app](https://railway.app) and create a new project.
2. Add a **MySQL** plugin/service.
3. Add a **GitHub repo** or deploy from folder (`backend/` as root directory).

### 2. Environment variables

Set these in Railway for the Django service:

| Variable              | Value                                      |
|-----------------------|--------------------------------------------|
| `SECRET_KEY`          | Random secure string                       |
| `DEBUG`               | `False`                                    |
| `ALLOWED_HOSTS`       | `your-app.up.railway.app,.railway.app`     |
| `DATABASE_URL`        | `${{MySQL.MYSQL_URL}}` (reference MySQL)   |
| `CORS_ALLOWED_ORIGINS`| `https://your-frontend.vercel.app`         |

Railway MySQL provides `MYSQL_URL` — use it as `DATABASE_URL`.

### 3. Deploy

Railway uses `Procfile` and `railway.json`:

- Installs from `requirements.txt`
- Runs migrations on start
- Starts Gunicorn

Your API URL will be: `https://your-backend.up.railway.app/api`

---

## Deploy Frontend (Vercel)

1. Push `frontend/` to GitHub.
2. Import project in [vercel.com](https://vercel.com).
3. Set root directory to `frontend`.
4. Add environment variable:

```
VITE_API_URL=https://your-backend.up.railway.app/api
```

5. Deploy.

`vercel.json` handles SPA routing.

### Alternative: Railway Frontend

Deploy `frontend/` as a static site or Node service:

```bash
npm run build
```

Serve the `dist/` folder with a static host, or use Railway's static site option.

---

## Environment Variables Summary

### Backend (`backend/.env`)

| Variable              | Description                    |
|-----------------------|--------------------------------|
| `SECRET_KEY`          | Django secret key              |
| `DEBUG`               | `True` local, `False` prod     |
| `ALLOWED_HOSTS`       | Comma-separated hosts          |
| `DATABASE_URL`        | MySQL connection URL           |
| `CORS_ALLOWED_ORIGINS`| Frontend URL(s)                |

### Frontend (`frontend/.env`)

| Variable        | Description          |
|-----------------|----------------------|
| `VITE_API_URL`  | Backend API base URL |

---

## Quick Test Flow

1. **Signup** as Admin at `/signup`
2. **Signup** a second user as Member
3. Admin: create a **Project** on Projects page
4. Admin: create a **Task**, assign to member, set 2h estimate
5. Member: login, go to **Tasks**, update status, click **Start Task**
6. Check **Dashboard** for stats

---

## Troubleshooting

**`mysqlclient` install fails (Windows)**  
Install [MySQL Connector/C](https://dev.mysql.com/downloads/connector/c/) or use WSL/Linux for development.

**CORS errors**  
Ensure `CORS_ALLOWED_ORIGINS` matches your exact frontend URL (no trailing slash).

**401 on API calls**  
Check `VITE_API_URL` ends with `/api` and tokens are stored after login.

**Migrations**  
Run `python manage.py makemigrations && python manage.py migrate` after model changes.

---

## License

MIT — free to use for learning and projects.
