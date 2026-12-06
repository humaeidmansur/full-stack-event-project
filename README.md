# ✈️ TravelEvents

**Discover. Connect. Explore.**

TravelEvents is a full-stack travel event platform where users can discover upcoming trips, connect with fellow travelers, create travel events, and join exciting adventures around the world.

## 🌍 Features

- **Explore Events:** Browse upcoming travel events and destinations.
- **Create Events:** Create and publish your own travel experiences.
- **Join Events:** Join events and manage your participation.
- **Dashboard:** Manage created events and joined events.
- **Authentication:** Email/password and Google login with Better Auth.
- **Secure APIs:** JWT-based authentication for protected backend routes.
- **Image Uploads:** Cloudinary integration.
- **Responsive Design:** Mobile-friendly interface with light and dark modes.
- **Custom 404 Page:** Friendly navigation for unavailable routes.

## 🛠️ Tech Stack

| Frontend | Backend & Services |
|---|---|
| Next.js | Node.js |
| React | Express.js |
| TypeScript | MongoDB |
| Tailwind CSS | Better Auth |
| DaisyUI | JWT |
| Lucide React | Cloudinary |

## 📁 Project Structure

```text
full-stack-event-project/
│
├── public/
│   └── images/
│
├── server/
│   └── index.js                 # Express backend and REST APIs
│
├── src/
│   ├── app/
│   │   ├── page.tsx             # Homepage
│   │   ├── layout.tsx           # Root layout
│   │   ├── not-found.tsx        # Custom 404 page
│   │   │
│   │   ├── login/
│   │   │   └── page.tsx         # Login page
│   │   │
│   │   ├── events/
│   │   │   └── [id]/
│   │   │       └── page.tsx     # Event details
│   │   │
│   │   ├── create-event/
│   │   │   └── page.tsx         # Create an event
│   │   │
│   │   └── dashboard/
│   │       ├── joined-events/
│   │       │   └── page.tsx     # Joined events
│   │       └── ...              # Other dashboard pages
│   │
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── ThemeProvider.tsx
│   │   └── UpcomingEvents.tsx
│   │
│   └── lib/
│       ├── auth.ts              # Better Auth configuration
│       └── auth-client.ts       # Authentication client and JWT
│
├── .env                         # Environment variables
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```



## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/humaeidmansur/full-stack-event-project.git
cd full-stack-event-project
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root and configure your MongoDB, Better Auth, Google OAuth, API URL, and Cloudinary credentials.

### 4. Run the application

Start the backend:

```bash
npm run server:dev
```

Start the frontend in another terminal:

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

## ☁️ Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Image Hosting:** Cloudinary

## 🎯 Project Goal

This project was developed to practice full-stack web development, API integration, authentication, database operations, and deployment.

---

**Built with ❤️ by Humaeid Bin Mansur**