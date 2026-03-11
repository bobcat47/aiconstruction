# AI Construction Platform - Development Plan

## Design Guidelines

### Design References (Primary Inspiration)
- **Stripe.com**: Clean, professional, tech-forward aesthetic
- **Linear.app**: Modern dashboard design with excellent UX
- **Figma.com**: Collaborative platform interface patterns
- **Style**: Modern Tech Platform + Professional Dashboard + Clean Minimalism

### Color Palette
- Primary: #0F172A (Slate 900 - dark backgrounds)
- Secondary: #1E293B (Slate 800 - cards/sections)
- Accent: #3B82F6 (Blue 500 - CTAs and highlights)
- Success: #10B981 (Emerald 500 - positive actions)
- Warning: #F59E0B (Amber 500 - alerts)
- Text: #F8FAFC (Slate 50), #94A3B8 (Slate 400 - secondary)

### Typography
- Heading1: Inter font-weight 700 (48px)
- Heading2: Inter font-weight 600 (36px)
- Heading3: Inter font-weight 600 (24px)
- Body/Normal: Inter font-weight 400 (16px)
- Body/Emphasize: Inter font-weight 600 (16px)
- Navigation: Inter font-weight 500 (14px)

### Key Component Styles
- **Buttons**: Primary - Blue (#3B82F6), white text, 8px rounded, hover: brighten 10%
- **Cards**: Dark slate (#1E293B), 1px border (#334155), 12px rounded, hover: lift 4px
- **Forms**: Dark inputs with subtle borders, focus: blue accent ring
- **Dashboard**: Grid layouts with consistent spacing, data visualization with charts

### Layout & Spacing
- Hero section: Full viewport with gradient background
- Dashboard grid: 3 columns desktop, 2 tablet, 1 mobile, 24px gaps
- Section padding: 80px vertical, 24px horizontal
- Card padding: 24px

### Images to Generate
1. **hero-construction-ai.jpg** - Futuristic construction site with AI elements, drones, modern architecture (Style: photorealistic, tech-forward)
2. **dashboard-analytics.jpg** - Modern dashboard interface showing construction analytics and data (Style: photorealistic, screen mockup)
3. **worker-profile.jpg** - Professional construction worker with safety gear on site (Style: photorealistic, professional)
4. **land-map-interface.jpg** - Aerial view of land parcels with digital overlay markers (Style: photorealistic, tech overlay)

---

## Development Tasks

1. **Setup & Structure**
   - Initialize shadcn-ui template ✓
   - Install dependencies ✓
   - Generate all 4 images using ImageCreator.generate_images

2. **Homepage (src/pages/Index.tsx)**
   - Hero section with platform explanation
   - Feature highlights (AI agents, workers, land acquisition)
   - CTA buttons for "AI Agent Login" and "Worker Portal"
   - How it works section
   - Footer with links

3. **Authentication Pages**
   - src/pages/Login.tsx - Login page with role selection
   - src/pages/Register.tsx - Registration with separate forms for agents/workers

4. **AI Agent Dashboard (src/pages/AgentDashboard.tsx)**
   - Project creation form
   - Active projects list with status
   - Worker browsing interface
   - Budget tracking component
   - Analytics overview

5. **Worker Portal (src/pages/WorkerPortal.tsx)**
   - Profile setup/edit form
   - Job listings with filters (location, skill, pay)
   - Application management
   - Earnings tracker

6. **Land Acquisition Module (src/pages/LandAcquisition.tsx)**
   - Map interface component (using placeholder map)
   - Land parcel cards with details
   - Filter sidebar (location, size, price, zoning)
   - Purchase/lease request modal

7. **Project Management (src/pages/ProjectManagement.tsx)**
   - Project detail view
   - Milestone timeline
   - Communication interface
   - Payment processing UI
   - File sharing component

8. **Shared Components**
   - src/components/Navbar.tsx - Navigation with role-based menu
   - src/components/ProjectCard.tsx - Reusable project display
   - src/components/WorkerCard.tsx - Worker profile card
   - src/components/LandCard.tsx - Land parcel card
   - src/components/StatsCard.tsx - Dashboard statistics

9. **Routing & Navigation**
   - Update src/App.tsx with all routes
   - Protected route wrapper for authenticated pages

10. **Styling & Polish**
    - Update src/index.css with custom styles
    - Ensure responsive design across all pages
    - Add loading states and transitions

11. **Testing & Build**
    - Run pnpm run lint
    - Fix any errors
    - Run pnpm run build
    - Final check with CheckUI