# Event Booking System

An online event booking platform where users can browse events, select seats, and book tickets. Admins can create, update, and manage events.

**Repository:** [https://github.com/Uday-132/Event_Booking](https://github.com/Uday-132/Event_Booking)

## Features

- User registration and login (JWT authentication)
- Browse and search events by category
- Interactive seat selection and booking
- User profile and booking history
- Admin dashboard to create, edit, and delete events
- QR code ticket verification

## Tech Stack

| Layer    | Technologies                                      |
|----------|---------------------------------------------------|
| Frontend | React 19, Vite, Tailwind CSS, React Router, Axios |
| Backend  | FastAPI, SQLAlchemy, PostgreSQL, JWT, Uvicorn     |
| Database | PostgreSQL (via SQLAlchemy)                       |

## Project Structure

```
Event_Booking/
├── Tickets/
│   ├── backend/          # FastAPI backend API
│   │   ├── app/          # Python application (routes, models, schemas)
│   │   ├── run.py        # Server entry point
│   │   └── requirements.txt
│   └── frontend/
│       └── events/       # React + Vite frontend
│           └── src/
│               └── components/
```

## Prerequisites

- **Node.js** (v18+)
- **Python** (v3.10+)
- **PostgreSQL** database

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Uday-132/Event_Booking.git
cd Event_Booking
```

### 2. Backend setup

```bash
cd Tickets/backend
```

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Update `.env` with your values:

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/mernback?schema=public
JWT_SECRET=your_jwt_secret_here
PORT=8060
```

Install Python dependencies and start the server:

```bash
pip install -r requirements.txt
python run.py
```

The API runs at **http://localhost:8060**

### 3. Frontend setup

Open a new terminal:

```bash
cd Tickets/frontend/events
npm install
npm run dev
```

The frontend runs at **http://localhost:5173** (default Vite port).

## API Endpoints

| Method | Endpoint                  | Description              | Auth   |
|--------|---------------------------|--------------------------|--------|
| POST   | `/api/auth/register`      | Register a new user      | No     |
| POST   | `/api/auth/login`         | Login and get JWT token  | No     |
| GET    | `/api/events`             | List all events          | No     |
| GET    | `/api/events/:id`         | Get event by ID          | No     |
| POST   | `/api/events`             | Create a new event       | Admin  |
| PUT    | `/api/events/:id`         | Update an event          | Admin  |
| DELETE | `/api/events/:id`         | Delete an event          | Admin  |
| POST   | `/api/bookings`           | Create a booking         | User   |
| GET    | `/api/bookings/my`        | Get current user bookings| User   |
| DELETE | `/api/bookings/:id`       | Cancel a booking         | User   |

## Environment Variables

| Variable       | Description                          | Default  |
|----------------|--------------------------------------|----------|
| `DATABASE_URL` | PostgreSQL connection string         | Required |
| `JWT_SECRET`   | Secret key for signing JWT tokens    | Required |
| `PORT`         | Backend server port                  | `8060`   |

## Scripts

### Backend

```bash
python run.py        # Start dev server with hot reload
```

### Frontend

```bash
npm run dev          # Start Vite dev server
npm run build        # Production build
npm run preview      # Preview production build
```

## Author

**Uday** — [GitHub](https://github.com/Uday-132)

## License

ISC
