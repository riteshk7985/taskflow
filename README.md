# TaskFlow

TaskFlow is a simple task management web app. Users can create an account, log in, and manage their daily tasks.

## Features
- User registration and login
- Personalized dashboard with user's name
- Add tasks with title, description, priority and due date
- Priority levels: Low, Medium, High
- Mark tasks as done
- Delete tasks
- Search tasks by title
- Filter tasks: All, Pending, Done
- Logout
- Glassmorphism UI with animated gradient background
- Task stats (Total / Pending / Done) with progress bar
- Color-coded priority tags (High / Medium / Low)
- Delete confirmation popup
- Voice input to add tasks (Web Speech API)
- Smart priority: important keywords like "exam" or "urgent" set priority to High automatically
- Export tasks to Excel (CSV)
- Confetti celebration when all tasks are done
- Time-based greeting (Good Morning / Evening)

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express

## Live Links
- Frontend: https://taskflow-sable-ten.vercel.app
- Backend: https://taskflow-backend-vujs.onrender.com

## How to Run Locally

### 1. Backend
```
cd backend
npm install
npm start
```

Create a .env file inside the backend folder with your own values.

### 2. Frontend
```
cd frontend
npm install
npm run dev
```

## Author
Ritesh