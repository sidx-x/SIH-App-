# Quick Database Fix

## The Problem
You're seeing these errors:
```
Error fetching students: Could not find the table 'public.students' in the schema cache
Error creating user: Could not find the table 'public.users' in the schema cache
```

This means the database tables haven't been created yet.

## Quick 3-Step Fix

### Step 1: Open Supabase SQL Editor
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click "SQL Editor" in the sidebar

### Step 2: Run the Setup Script
1. Click "New query"
2. Copy ALL the content from `/supabase/functions/server/sql-setup.sql` (it's a long file)
3. Paste it into the SQL editor
4. Click "Run" (green play button)

### Step 3: Verify Setup
1. Go to "Table Editor" in your Supabase dashboard
2. You should see these tables:
   - ✅ `users`
   - ✅ `students` 
   - ✅ `teachers`
   - ✅ `subjects`
   - ✅ `attendance_records`
   - ✅ `community_events`
   - ✅ `password_reset_logs`

## After Setup

Once the tables are created:
1. The app will automatically detect the database
2. You'll see "Database connected successfully" in the server logs
3. Student management will work with the database instead of localStorage
4. All data will persist properly

## Test the Fix

After running the SQL script:
1. Try adding a student through the admin interface
2. The error should be gone
3. Check the server logs - you should see "✅ Database connected successfully"

## Default Data Created

The SQL script also creates:
- **Admin Teacher**: Login ID `456789`, Password `1234`
- **Default Student**: Login ID `s69909`, Password `siiddhant` 
- **Default Subjects**: DSA, Computer Organisation, OOP, AI, Maths, Entrepreneurship

## Need Help?

If you still see errors after following these steps:
1. Check that all tables were created in Table Editor
2. Verify your service role key has the correct permissions
3. Check the Edge Function logs for any additional error details

The app is designed to work in fallback mode, so it will continue functioning even during setup.