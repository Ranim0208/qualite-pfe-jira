# PFE App — Frontend

A React-based project management platform built for end-of-studies projects (PFE). It supports three user roles — **Student**, **Supervisor**, and **Company** — each with their own dashboard, meetings, validations, and task tracking.

---

## Tech Stack

| Tool                                            | Purpose                 |
| ----------------------------------------------- | ----------------------- |
| [React 19](https://react.dev/)                  | UI library              |
| [Vite](https://vitejs.dev/)                     | Build tool & dev server |
| [React Router DOM v7](https://reactrouter.com/) | Client-side routing     |
| [Axios](https://axios-http.com/)                | HTTP client             |
| [Bootstrap 5](https://getbootstrap.com/)        | CSS framework           |
| [Lucide React](https://lucide.dev/)             | SVG icon library        |
| [ESLint](https://eslint.org/)                   | Code linting            |

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- A running instance of the backend API (default: `http://localhost:5000`)

### Installation

```bash
# Clone the repository
git clone https://github.com/medmehdibt12/FrontendPFE.git
cd FrontendPFE

# Install dependencies
npm install
```

### Environment variables

Create a `.env` file at the root of the project:

```env
VITE_API_URL=http://localhost:5000
```

### Running the app

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

---

## Project Structure

```
src/
├── assets/               # Static images and icons
├── components/           # Reusable UI components
│   ├── meetings/         # MeetingBoard, MeetingCard, MeetingModal...
│   ├── message/          # Toast, ToastConfirm
│   ├── sprint/           # SprintCard, SprintModal, SprintProgress...
│   ├── tasks/            # TaskModals, TaskEvaluateModal...
│   ├── userStory/        # UserStoryBoard, UserStoryCard...
│   ├── validations/      # ValidationsBoard
│   └── Navbar.jsx
├── hooks/                # Custom React hooks
│   └── useToast.js
├── pages/                # Route-level page components
│   ├── auth/             # AuthPage (login & signup)
│   ├── company/          # CompanyPage, CompanyMeetingsPage, CompanyValidationsPage
│   ├── dashboard/        # DashboardPage (multi-role)
│   ├── student/          # StudentPage, TasksPage, UserStoryPage, MeetingsPage...
│   │   └── myproject/    # MyProjectPage + tabs (TabProject, TabSprints, TabReports)
│   └── supervisor/       # SupervisorPage, SupervisorMeetingsPage...
├── services/             # Axios API call functions (one file per resource)
├── styles/               # CSS files (one per feature)
├── utils/                # Utility functions
│   ├── apiError.js       # Centralized API error parser
│   └── reportGenerator.js # HTML report generation
├── App.jsx               # Router and route definitions
└── main.jsx              # React entry point
```

---

## Features

### Authentication

- Login and signup with role-based redirection
- JWT token stored in `localStorage`

### Student

- View and manage their assigned project
- Create and manage **Sprints** with progress tracking
- Create and manage **User Stories** per sprint (Kanban board)
- Manage **Tasks** per user story (CRUD + status tracking)
- Submit tasks for validation
- Schedule and track **Meetings**
- Generate and upload **Sprint Reports**

### Supervisor

- View all supervised projects
- Validate or reject student meetings
- Track task validations across projects

### Company

- View projects linked to their company
- Validate or reject meetings
- Monitor project progress

### Dashboard (all roles)

- Role-specific overview with global stats
- Aggregated task completion and validation rates
- Latest meetings and reports per project

---

## Routing

| Path                            | Role       | Description                       |
| ------------------------------- | ---------- | --------------------------------- |
| `/`                             | All        | Login / Signup                    |
| `/student`                      | Student    | Student home                      |
| `/my-project`                   | Student    | Project details, sprints, reports |
| `/sprint/:sprintId/userstories` | Student    | User stories for a sprint         |
| `/tasks`                        | Student    | Task board                        |
| `/userstory/:userStoryId/tasks` | Student    | Tasks for a user story            |
| `/my-project/meetings`          | Student    | Student meetings                  |
| `/my-project/validations`       | Student    | Task validations                  |
| `/supervisor`                   | Supervisor | Supervisor home                   |
| `/supervisor/meetings`          | Supervisor | Supervisor meetings               |
| `/supervisor/validations`       | Supervisor | Supervisor validations            |
| `/company`                      | Company    | Company home                      |
| `/company/meetings`             | Company    | Company meetings                  |
| `/company/validations`          | Company    | Company validations               |
| `/dashboard`                    | All        | Global dashboard                  |

---

## Team

### Équipe A – Projets & Sprints (+ Dashboard)

- Mahdi Ben Taher
- Ryned Soua

### Équipe B – User Stories & Rapports

- Ranim Ben Cheikh
- Maycem Ben Lagha

### Équipe C – Tâches & Workflow

- Mouadh Wannasi
- Khouloud Hamadi

### Équipe D – Validations & Réunions

- Ines Cherif
- Firas Chabouh

---

## Git Workflow

Branches follow the `feature/<name>` and `fix/<name>` naming convention.  
All changes go through **Pull Requests** — no direct pushes to `main`.

---

## License

This project was developed as part of an academic end-of-studies project (PFE). All rights reserved.
