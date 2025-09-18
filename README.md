# Warp - Content Management System

A modern full-stack content management system built with Node.js and React.

## Architecture

- **Backend**: Node.js + Express + PostgreSQL (Neon DB) + Drizzle ORM
- **Frontend**: React 18 + React Router + Axios + Lucide Icons
- **Database**: PostgreSQL with Drizzle migrations
- **API**: RESTful API with comprehensive user and post management

## Features

### Backend API
- User management (CRUD operations, activation/deactivation)
- Post management with author relationships
- Comment system
- Authentication middleware ready
- Health check endpoints
- Statistics and analytics endpoints
- Comprehensive logging with Winston

### Frontend
- **Clean Modern Design**: Beautiful, responsive UI with gradient themes
- **User Management**: Browse, search, and manage users with status indicators
- **Post Management**: Create, view, and manage posts with rich content
- **Dashboard**: Analytics dashboard with statistics and recent activity
- **Responsive Design**: Mobile-first approach that works on all devices

## Quick Start

### Prerequisites
- Node.js 16+
- PostgreSQL database (or Neon DB account)

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <your-repo-url>
   cd warp
   npm install
   cd frontend && npm install && cd ..
   ```

2. **Set up environment variables:**
   ```bash
   # Backend
   cp .env.example .env
   # Edit .env with your database credentials
   
   # Frontend
   cp frontend/.env.example frontend/.env
   ```

3. **Set up database:**
   ```bash
   npm run db:push
   ```

4. **Start both servers:**
   ```bash
   ./start-dev.sh
   ```

   Or manually:
   ```bash
   # Terminal 1 - Backend (port 3000)
   npm start
   
   # Terminal 2 - Frontend (port 3001)
   cd frontend && npm start
   ```

### Access the Application

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **API Health Check**: http://localhost:3000/health

## API Endpoints

### Users
- `GET /api/users` - Get all users (with pagination)
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/stats` - Get user statistics
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `POST /api/users/:id/activate` - Activate user
- `POST /api/users/:id/deactivate` - Deactivate user

### Posts
- `GET /api/posts` - Get all posts with authors
- `GET /api/posts/:id` - Get post by ID
- `GET /api/posts/stats` - Get post statistics
- `GET /api/posts/author/:authorId` - Get posts by author
- `POST /api/posts` - Create post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

## Project Structure

```
warp/
├── src/                    # Backend source
│   ├── config/            # Database and logger config
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Express middleware
│   ├── models/           # Database schemas
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   └── utils/            # Utility functions
├── frontend/             # React frontend
│   ├── public/           # Static assets
│   └── src/
│       ├── components/   # React components
│       └── services/     # API client
├── drizzle/             # Database migrations
├── logs/                # Application logs
└── start-dev.sh         # Development startup script
```

## Development

### Backend Development
```bash
npm run dev          # Start with nodemon
npm run lint         # Lint code
npm run format       # Format with prettier
npm run db:studio    # Open Drizzle Studio
```

### Frontend Development
```bash
cd frontend
npm start            # Development server
npm run build        # Production build
```

### Database Management
```bash
npm run db:generate  # Generate migrations
npm run db:migrate   # Run migrations
npm run db:push      # Push schema changes
npm run db:studio    # Database admin UI
```

## Technology Stack

### Backend
- **Framework**: Express.js 5
- **Database**: PostgreSQL with Neon serverless
- **ORM**: Drizzle with migrations
- **Security**: Helmet, CORS, bcrypt
- **Logging**: Winston with file rotation
- **Validation**: Express validation middleware

### Frontend
- **Framework**: React 18 with hooks
- **Routing**: React Router 6
- **HTTP Client**: Axios with interceptors
- **Icons**: Lucide React (1000+ icons)
- **Styling**: Modern CSS with Grid/Flexbox
- **Build**: Create React App

## Production Deployment

1. **Build frontend:**
   ```bash
   cd frontend && npm run build
   ```

2. **Set production environment variables**

3. **Run database migrations:**
   ```bash
   npm run db:migrate
   ```

4. **Start production server:**
   ```bash
   NODE_ENV=production npm start
   ```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT License - see LICENSE file for details.