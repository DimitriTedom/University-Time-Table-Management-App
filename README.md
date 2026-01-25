# � University Timetable Management App

A modern university timetable management system built with **Next.js 15**, **Clerk Authentication**, **Supabase**, and **shadcn/ui**.

This application provides a complete solution for managing university courses, schedules, student enrollments, and teacher assignments with real-time synchronization and secure authentication.

---

## 📦 Features

- ✅ **Next.js 15** with React 19 and App Router
- ✅ **Clerk Authentication** with native Supabase integration
- ✅ **Supabase** for database and real-time features
- ✅ **Row Level Security (RLS)** for data protection
- ✅ **TypeScript** for type safety
- ✅ **Tailwind CSS v3.4** for styling
- ✅ **shadcn/ui** components
- ✅ **Lucide Icons**
- ✅ **Automatic user sync** between Clerk and Supabase
- ✅ **Student dashboard** with timetable and courses
- ✅ **Dark mode support**

---

## 🧰 Requirements

| Tool    | Version     |
| ------- | ----------- |
| Node.js | `>=20.12.0` |
| Bun     | `>=1.2.10`  |

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd University-Time-Table-Management-App
```

### 2. Install dependencies

```bash
bun install
```

### 3. Run the development server

### 3. Set up environment variables

Create a `.env.local` file in the root directory:

```bash
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/student/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/student/dashboard

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 4. Configure Clerk + Supabase Integration

#### Step 4.1: Activate Clerk Supabase Integration
1. Go to [Clerk Dashboard](https://dashboard.clerk.com/)
2. Select your application
3. Navigate to **Integrations** → **Supabase**
4. Click **"Activate Supabase integration"**
5. Copy your **Clerk domain** (e.g., `your-app.clerk.accounts.dev`)

#### Step 4.2: Add Clerk to Supabase
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Authentication** → **Signin/Signup** → **Third-party**
4. Click **"Add provider"** → Select **"Clerk"**
5. Paste your Clerk domain from Step 4.1
6. Click **"Create connection"**

### 5. Set up the database

1. Go to your Supabase Dashboard → **SQL Editor**
2. Create a new query
3. Copy the content from `supabase/migrations/20260124000000_complete_schema.sql`
4. Paste and click **"Run"**
5. Run this additional SQL to grant permissions:

```sql
-- Grant service_role access to all tables
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT USAGE ON SCHEMA public TO service_role;

-- Grant access to authenticated users
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
```

### 6. Run the development server

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

---

## 🛠 Scripts

| Script  | Description                   |
| ------- | ----------------------------- |
| `dev`   | Starts the development server |
| `build` | Builds the production app     |
| `start` | Starts the production server  |
| `lint`  | Lints the codebase            |

---

## 🏗 Project Structure

```
University-Time-Table-Management-App/
├── app/
│   ├── (auth)/
│   │   ├── sign-in/           # Sign in page
│   │   └── sign-up/           # Sign up page
│   ├── student/
│   │   ├── dashboard/         # Student dashboard
│   │   ├── timetable/         # Student timetable view
│   │   ├── courses/           # Student courses
│   │   └── profile/           # Student profile
│   ├── actions/
│   │   └── sync-user.ts       # User sync server action
│   ├── layout.tsx             # Root layout with Clerk
│   └── page.tsx               # Landing page
├── components/
│   └── ui/                    # shadcn/ui components
├── lib/
│   ├── supabase/
│   │   ├── client.ts          # Supabase client for browser
│   │   └── server.ts          # Supabase server client
│   └── utils.ts               # Utility functions
├── supabase/
│   └── migrations/
│       └── 20260124000000_complete_schema.sql  # Database schema
├── middleware.ts              # Clerk middleware for route protection
└── .env.local                 # Environment variables (not in git)
```

---

## 🔐 Authentication Flow

1. **User signs up** with Clerk
2. **Clerk creates user** in their system
3. **User redirected** to student dashboard
4. **Auto-sync triggered** - `syncUserToSupabase()` called
5. **Service role key** bypasses RLS to create user record
6. **Subsequent requests** use Clerk JWT with native Supabase integration
7. **RLS policies** enforce data access based on `auth.jwt()->>'sub'`

---

## 🗄 Database Schema

The application uses the following main tables:

- **users** - User accounts (synced from Clerk)
- **students** - Student profiles linked to users
- **teachers** - Teacher profiles linked to users
- **departments** - Academic departments
- **programs** - Degree programs
- **program_levels** - Program years (Level 1, 2, 3)
- **courses** - Course information
- **classrooms** - Classroom details
- **time_slots** - Available time slots
- **timetable_entries** - Scheduled classes
- **enrollments** - Student course enrollments
- **notifications** - User notifications

All tables use **Row Level Security (RLS)** for data protection.

---

## 🧩 Key Technologies

### Authentication & Database
- **Clerk** - Modern authentication with native Supabase integration
- **Supabase** - PostgreSQL database with real-time features and RLS

### Frontend
- **Next.js 15** - React framework with App Router
- **React 19** - Latest React features
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **shadcn/ui** - Beautiful component library
- **Lucide Icons** - Icon library

---

## 📝 Notes

- **Service Role Key**: Used only for initial user sync to bypass RLS. Keep it secure and never expose to client.
- **Native Integration**: Uses Clerk's native Supabase integration (no JWT templates needed).
- **RLS Policies**: All policies use `auth.jwt()->>'sub'` to access the Clerk user ID.
- **Automatic Sync**: Users are automatically synced to Supabase on first login.

---

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

---

## 📬 Support

For questions or issues:
- Check the [Clerk Documentation](https://clerk.com/docs)
- Check the [Supabase Documentation](https://supabase.com/docs)
- Open an issue on GitHub

---

Made with ❤️ by [SnowDev](https://github.com/DimitriTedom)

