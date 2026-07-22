# 📝 MERN Blog Platform — Full Stack with Access Control & AI Integration

A production-ready blogging platform built with MongoDB, Express.js, React, and Node.js. Features role-based access control, a follower system, personal to-do tasks, and AI-assisted content generation.

---

## 🗂️ Project Structure

```
mern-blog-platform/
│
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, Login, Get Me
│   │   ├── postController.js      # CRUD + Access Control logic
│   │   ├── followController.js    # Follow / Unfollow
│   │   ├── todoController.js      # Private task manager
│   │   └── aiController.js        # OpenAI content generation
│   ├── middleware/
│   │   └── authMiddleware.js      # JWT protect middleware
│   ├── models/
│   │   ├── User.js                # User schema (followers/following)
│   │   ├── Post.js                # Post schema (visibility enum)
│   │   └── Todo.js                # Todo schema (private per user)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── postRoutes.js
│   │   ├── followRoutes.js
│   │   ├── todoRoutes.js
│   │   └── aiRoutes.js
│   └── server.js                  # Express app entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── auth/              # (reserved for auth components)
│       │   ├── blog/
│       │   │   ├── PostCard.js    # Blog post card with actions
│       │   │   ├── PostCard.css
│       │   │   ├── PostForm.js    # Reusable create/edit form
│       │   │   └── PostForm.css
│       │   ├── layout/
│       │   │   ├── Navbar.js      # Navigation with auth links
│       │   │   └── Navbar.css
│       │   └── todo/
│       │       ├── TodoItem.js    # Single todo with toggle/delete
│       │       └── TodoItem.css
│       ├── context/
│       │   └── AuthContext.js     # Global auth state (React Context)
│       ├── pages/
│       │   ├── HomePage.js        # Feed with visibility filter
│       │   ├── LoginPage.js
│       │   ├── RegisterPage.js
│       │   ├── PostPage.js        # Single post with like/follow
│       │   ├── CreatePostPage.js
│       │   ├── EditPostPage.js
│       │   ├── ProfilePage.js     # User profile + tabs
│       │   ├── TodoPage.js        # Private task manager
│       │   ├── AiPage.js          # AI content generator
│       │   └── Pages.css          # Shared page styles
│       ├── utils/
│       │   └── api.js             # Axios instance + all API calls
│       ├── App.js                 # Routes + Auth guards
│       ├── index.js
│       └── index.css              # Global design system
│
├── .env.example                   # Environment variable template
├── .gitignore
├── package.json                   # Backend dependencies
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- OpenAI API key (for AI features)

### 1. Clone & Install Backend

```bash
cd mern-blog-platform
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/mern-blog
JWT_SECRET=your_super_secret_key
OPENAI_API_KEY=sk-...your-openai-key...
```

### 3. Install & Start Frontend

```bash
cd frontend
npm install
npm start
```

### 4. Start Backend

```bash
# From root directory
npm run dev
```

### 5. Access the App

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## 🔐 API Reference

### Auth
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login & get token |
| GET | `/api/auth/me` | Private | Get own profile |

### Posts
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/posts` | Private | Create post |
| GET | `/api/posts` | Optional Auth | Get visible posts |
| GET | `/api/posts/user/:userId` | Optional Auth | Get user's posts |
| GET | `/api/posts/:id` | Optional Auth | Get single post |
| PUT | `/api/posts/:id` | Private (Owner) | Update post |
| DELETE | `/api/posts/:id` | Private (Owner) | Delete post |
| PUT | `/api/posts/:id/like` | Private | Like / Unlike |

### Follow
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/follow/:id` | Private | Follow / Unfollow |
| GET | `/api/follow/:id/followers` | Public | Get followers |
| GET | `/api/follow/:id/following` | Public | Get following |

### Todos
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/todos` | Private | Create task |
| GET | `/api/todos` | Private | Get own tasks |
| PUT | `/api/todos/:id` | Private (Owner) | Update task |
| DELETE | `/api/todos/:id` | Private (Owner) | Delete task |

### AI
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/ai/generate` | Private | Generate blog content |
| POST | `/api/ai/suggest-titles` | Private | Suggest post titles |

---

## 🧠 Access Control Logic

The core of this project is the backend-enforced visibility system:

```
POST visibility:
  "draft"   → Only the author can view
  "private" → Only followers of the author can view
  "public"  → Everyone can view
```

This logic lives in `postController.js` and runs **on the server**, not the client — making it tamper-proof.

---

## 🔑 Key Technical Concepts

| Concept | Implementation |
|---------|---------------|
| Authentication | JWT with 7-day expiry |
| Authorization | Middleware + controller-level checks |
| Password Security | bcryptjs hashing with salt |
| API Design | RESTful with clear HTTP verbs |
| Database | MongoDB with Mongoose ODM |
| Relationships | ObjectId references (User ↔ Post ↔ Todo) |
| State Management | React Context API |
| AI Integration | OpenAI Chat Completions API |

---

## 🎯 Interview Talking Points

1. **Access Control** — Implemented in the backend controller using follower relationship checks, not just frontend hiding.
2. **JWT Flow** — Token stored in localStorage, sent via Authorization header, verified in middleware on every protected route.
3. **Optional Auth** — Some routes use a custom `optionalAuth` middleware allowing both guests and logged-in users to hit the same endpoint with different data.
4. **Follow System** — Bidirectional: following[] on requester, followers[] on target, updated atomically.
5. **AI Integration** — Separate, optional feature that doesn't affect core system stability.

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| AI | OpenAI API (GPT-3.5 Turbo) |
| Styling | Custom CSS with CSS Variables |
