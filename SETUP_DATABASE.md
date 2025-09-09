# Database Setup Instructions

## The Issue
You're seeing these errors because the database tables haven't been created yet:
- `Could not find the table 'public.students' in the schema cache`
- `Could not find the table 'public.users' in the schema cache`

## Quick Fix - Option 1: Manual SQL Setup (Recommended)

1. **Go to your Supabase Dashboard**
   - Open https://supabase.com/dashboard
   - Select your project
   - Go to the "SQL Editor" tab

2. **Run the SQL Setup Script**
   - Copy the contents of `/supabase/functions/server/sql-setup.sql`
   - Paste it into the SQL Editor
   - Click "Run" to execute the script

3. **Verify Tables Created**
   - Go to the "Table Editor" tab
   - You should see tables: `users`, `students`, `teachers`, `subjects`, `attendance_records`, etc.

## Quick Fix - Option 2: Automatic Setup (Alternative)

If you prefer automatic setup, I can modify the server to create tables automatically on first run.

## What the SQL Script Does

- Creates all required tables (`users`, `students`, `teachers`, `subjects`, `attendance_records`, etc.)
- Sets up proper relationships and constraints
- Creates indexes for performance
- Inserts default data:
  - Admin teacher (email: admin@university.edu, password: 1234)
  - Default student (email: wadherasiddhant@gmail.com, password: siiddhant)
  - Default subjects for B.Tech CS 5th semester

## After Setup

Once you run the SQL script:
1. The app will automatically switch from KV store fallback to full database mode
2. All student management features will work with the database
3. Data will persist properly across sessions
4. You can add students through the admin interface and they'll be stored in PostgreSQL

## Troubleshooting

If you still see errors after running the SQL:
1. Check that all tables were created in the "Table Editor"
2. Verify your service role key has proper permissions
3. Check the server logs for any additional error details

The app is designed to work in both modes (database + KV fallback) so it will continue functioning even during setup.