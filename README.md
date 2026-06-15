# Hostel Guardian 🛡️
> Hostel Complaint and Safety Management System for Colleges and Universities.

Hostel Guardian is an enterprise-grade full-stack web application designed to streamline complaint registrations, notice bulletin updates, and real-time safety alert broadcasts for university campuses.

---

## Key Features & Roles

### 🧑‍🎓 Student
- **Filing Maintenance Tickets**: Submit issue tickets with defined category, detailed text, and severity settings.
- **Timeline Discussion**: Write messages on open tickets to coordinate with wardens.
- **Safety alerts**: Double-click rapid dispatch button to flag emergencies (medical, fire, intruder) with precise locations.
- **Official Bulletin Board**: View all announcements targeted to their assigned hostel block.

### 🧑‍💼 Warden
- **Ticket Console**: View all filed complaints submitted within their specific hostel.
- **Ticket Actions**: Modify ticket states (`in-progress`, `resolved`, `rejected`) and add comments to timeline logs.
- **Safety monitoring**: Track real-time emergency dispatches in their block and mark alerts as acknowledged or resolved.
- **Announcement board**: Create and delete announcements targeted to 'All' or specific hostel blocks.

### 🧑‍💻 Admin
- **Global Overview**: Complete visibility across all hostels, notice releases, maintenance tickets, and safety alerts.
- **User Audits**: Inspect user roles and contact directories.

---

## Technology Stack

- **Frontend**: React (Vite), Tailwind CSS, React Router, Recharts, Axios, Lucide Icons.
- **Backend**: Node.js, Express.js, JWT Cookie Auth, Role-Based Access Control (RBAC), express-validator.
- **Database**: MongoDB Atlas, Mongoose.

---

## Project Structure

```
Google Hostel/
├── backend/
│   ├── config/             # DB and system configurations
│   ├── controllers/        # Express route handlers (auth, complaints, alerts, notices)
│   ├── middleware/         # Auth verify, RBAC checks, validator runners
│   ├── models/             # Mongoose schemas (User, Complaint, SafetyAlert, Notice)
│   ├── routes/             # Express routes
│   ├── server.js           # Server application bootstrapper
│   └── package.json
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/     # Layout, Sidebar, Navbar, RouteGuards
    │   ├── context/        # Session and Theme contexts
    │   ├── pages/          # Login, Register, Dashboard, Complaints, Emergency, Notices, Profile
    │   ├── services/       # Axios API wrapper clients
    │   ├── App.jsx         # App router wiring
    │   ├── index.css       # Core Tailwind and custom theme styles
    │   └── main.jsx
    └── package.json
```

---

## Installation & Setup

### Prerequisites
- Node.js installed (v18+ recommended)
- MongoDB running locally (default: `mongodb://localhost:27017`) or a MongoDB Atlas URI string.

### 1. Backend Setup
1. Open a terminal and navigate to the backend:
   ```bash
   cd backend
   ```
2. Configuration: The active configuration variables are already declared in `.env`. If you need custom ports or DB URLs, modify the variables inside `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/hostel-guardian
   JWT_SECRET=supersecretjwtkeyforhostelguardian2026
   NODE_ENV=development
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The server will spin up on port 5000.*

### 2. Frontend Setup
1. Open a new terminal and navigate to the frontend:
   ```bash
   cd frontend
   ```
2. Run Vite local server:
   ```bash
   npm run dev
   ```
   *The client application will run on [http://localhost:3000](http://localhost:3000). Active routing requests are reverse proxied automatically to port 5000.*

---

## REST API Specification

### Authentication Routes `/api/v1/auth`
| Method | Endpoint | Access | Body Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/register` | Public | `{ name, email, password, phone, role, hostelName, roomNumber }` | Register new profile |
| `POST` | `/login` | Public | `{ email, password }` | Authenticate profile & return JWT |
| `GET` | `/me` | Private | *None* | Get current user's profile |

### Complaints Routes `/api/v1/complaints`
| Method | Endpoint | Access | Body Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/` | Private (Student) | `{ title, description, category, severity }` | Create issue ticket |
| `GET` | `/` | Private | *None* | Retrieve tickets filtered by user role |
| `GET` | `/:id` | Private | *None* | Fetch complaint detail & timelines |
| `PUT` | `/:id/status` | Private (Warden/Admin) | `{ status }` | Change workflow state |
| `POST` | `/:id/comments` | Private | `{ message }` | Append a comment to discussion thread |

### Safety Alerts Routes `/api/v1/alerts`
| Method | Endpoint | Access | Body Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/` | Private | `{ type, description, location }` | Dispatch emergency panic signal |
| `GET` | `/` | Private | *None* | Retrieve active / logged alerts |
| `PUT` | `/:id/acknowledge` | Private (Warden/Admin) | `{ status }` | Acknowledge / resolve active emergency |

### Announcements Board Routes `/api/v1/notices`
| Method | Endpoint | Access | Body Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/` | Private (Warden/Admin) | `{ title, content, targetHostel }` | Post notice announcement |
| `GET` | `/` | Private | *None* | Fetch targeted announcements |
| `DELETE` | `/:id` | Private (Warden/Admin) | *None* | Remove bulletin announcement |

---

## Verifying Features
1. **Sign Up**: Create a Warden account first with an assigned Hostel name (e.g., `Ramanujan Hall`).
2. **Student signup**: Create a Student account, selecting `Ramanujan Hall` as the hostel and specifying a room number.
3. **Verify actions**: Log in as a student, register a maintenance complaint, or trigger a panic emergency alert.
4. **Warden Review**: Log in as a warden to see complaints and emergency alerts pop up in real-time on your dashboard, and change status or write comments to resolve them.
