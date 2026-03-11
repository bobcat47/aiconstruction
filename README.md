# 🤖 AI-Driven Construction Hub

A cutting-edge platform that bridges artificial intelligence and human expertise in the construction industry. Connect AI agents with skilled workers, manage projects efficiently, and handle payments securely with cryptocurrency support.

![AI Construction Hub](https://img.shields.io/badge/AI-Construction%20Hub-orange)
![React](https://img.shields.io/badge/React-19-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5+-blue)
![License](https://img.shields.io/badge/License-Apache%202.0-yellow)

## 🌟 Features

### 🤖 AI Agent Dashboard
- Intelligent project management powered by AI
- Automated workflow optimization
- Data-driven decision making
- Resource allocation automation

### 👷 Worker Portal
- Connect with verified construction professionals
- Browse skilled workers by specialty
- Review and rating system
- Human profile management

### 🏞️ Land Acquisition
- Browse available land parcels
- Compare locations and pricing
- Streamlined acquisition process
- Integration with brokers and contractors

### 💳 Crypto Payments
- Private and secure transactions with Monero
- Enhanced privacy for sensitive transactions
- Traditional payment options via Stripe
- Flexible subscription plans

### ✅ Verification System
- Verified badges for workers and agents
- Broker verification process
- Identity confirmation
- Trust-building credibility system

### 📊 Project Management
- Real-time project tracking
- Milestone management
- Team collaboration tools
- Progress monitoring

### 📜 Permit Tracking
- Track permit applications
- Status updates and notifications
- Document management
- Compliance monitoring

### 🔍 Public Records Search
- Search construction records
- Access historical data
- Property information lookup
- Regulatory compliance checks

### 💬 Conversations & Messaging
- Real-time messaging between stakeholders
- Project-specific chat rooms
- File sharing capabilities
- Notification system

### 🎯 Bounties
- Post and apply for bounties
- Reward-based task completion
- Escrow system
- Fair dispute resolution

### 🔐 API Keys
- Developer API access
- Rate limiting and quotas
- Integration documentation
- Secure key management

## 🏗️ Architecture

```
AI-Driven Construction Hub/
├── app/
│   ├── frontend/          # React + TypeScript Frontend
│   │   ├── src/
│   │   │   ├── components/     # UI Components (shadcn/ui)
│   │   │   ├── pages/          # Application pages
│   │   │   ├── contexts/       # React contexts (Auth, etc.)
│   │   │   ├── hooks/          # Custom React hooks
│   │   │   ├── lib/            # Utility functions
│   │   │   └── api/            # API client
│   │   ├── public/             # Static assets
│   │   └── dist/               # Production build
│   └── backend/           # FastAPI Backend
│       ├── routers/            # API route handlers
│       ├── models/             # SQLAlchemy database models
│       ├── services/           # Business logic
│       ├── schemas/            # Pydantic request/response models
│       ├── core/               # Core configuration & auth
│       ├── dependencies/       # Dependency injection
│       ├── middlewares/        # Custom middleware
│       └── alembic/            # Database migrations
└── docs/                  # Documentation
```

## 🚀 Tech Stack

### Frontend
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Authentication**: Supabase Auth

### Backend
- **Framework**: FastAPI
- **Database**: PostgreSQL + SQLAlchemy (async)
- **Migrations**: Alembic
- **Authentication**: JWT + python-jose
- **AI Integration**: OpenAI API
- **Payments**: Stripe
- **Server**: Uvicorn
- **Lambda Support**: Mangum (AWS Lambda adapter)

## 📋 Prerequisites

- Node.js 18+ (for frontend)
- Python 3.10+ (for backend)
- PostgreSQL 14+ (database)
- pnpm (package manager)

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/bobcat47/aiconstruction.git
cd aiconstruction
```

### 2. Frontend Setup

```bash
cd app/frontend

# Install dependencies
pnpm install

# Create environment file
cp .env.example .env
# Edit .env with your configuration

# Start development server
pnpm run dev
```

The frontend will be available at `http://localhost:5173`

### 3. Backend Setup

```bash
cd app/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
alembic upgrade head

# Start the server
python main.py
```

The backend API will be available at `http://localhost:8000`

### 4. Environment Variables

#### Frontend (.env)
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_URL=http://localhost:8000
```

#### Backend (.env)
```env
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/aiconstruction
SECRET_KEY=your_secret_key
OPENAI_API_KEY=your_openai_api_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
ENVIRONMENT=dev
```

## 📝 API Documentation

Once the backend is running, access the interactive API documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🧪 Testing

### Frontend Tests
```bash
cd app/frontend
pnpm run lint
```

### Backend Tests
```bash
cd app/backend
pytest tests/ -v
```

## 🚀 Deployment

### Build for Production

#### Frontend
```bash
cd app/frontend
pnpm run build
```

The production build will be in the `dist/` directory.

#### Backend
The backend can be deployed using:
- Docker containers
- AWS Lambda (using Mangum adapter)
- Traditional VPS/cloud servers

### Firebase Hosting

This project can be hosted on Firebase. See [Firebase Setup](#firebase-setup) below.

## 🔧 Firebase Setup

### Prerequisites
- Firebase CLI installed: `npm install -g firebase-tools`
- Firebase project created at https://console.firebase.google.com

### Deployment Steps

1. **Login to Firebase**
   ```bash
   firebase login
   ```

2. **Initialize Firebase** (in project root)
   ```bash
   firebase init
   ```
   - Select Hosting
   - Choose your Firebase project
   - Set public directory to `app/frontend/dist`
   - Configure as single-page app: Yes
   - Set up automatic builds: Optional

3. **Build and Deploy**
   ```bash
   cd app/frontend
   pnpm run build
   firebase deploy
   ```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the Apache 2.0 License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [shadcn/ui](https://ui.shadcn.com/) components
- Powered by [FastAPI](https://fastapi.tiangolo.com/)
- UI components from [Radix UI](https://www.radix-ui.com/)

## 📞 Support

For support, email support@aiconstruction.com or open an issue in the GitHub repository.

---

<p align="center">Built with ❤️ by the AI Construction Team</p>
