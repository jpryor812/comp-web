# Authentication & Role-Based Access Setup

This document explains the authentication system that has been implemented to provide separate experiences for students and recruiters.

## Overview

The system now supports:
- **Student Accounts**: Users with .edu email addresses
- **Recruiter Accounts**: Users with work email addresses
- **Role-based routing**: Different pages and layouts based on user type
- **Route protection**: Users can only access pages appropriate for their role

## Database Setup

### 1. Run the SQL Script

Copy and paste the contents of `database-setup.sql` into your Supabase SQL editor and run it. This will:

- Create a `profiles` table with user role information
- Set up Row Level Security (RLS) policies
- Create a trigger to automatically assign user types based on email domain
- Grant necessary permissions

### 2. Verify the Setup

After running the SQL script, you should see:
- A new `profiles` table in your Supabase dashboard
- RLS policies enabled on the profiles table
- A trigger function that automatically creates profile records

## How It Works

### User Type Detection

The system automatically detects user type based on email domain:

**Student Domains:**
- `.edu` (any educational domain)
- Specific universities: harvard.edu, mit.edu, stanford.edu, etc.

**Recruiter Domains:**
- All other domains (work emails)

### Authentication Flow

1. **Signup**: User enters email, password, and username
2. **Email Detection**: System determines user type based on email domain
3. **Profile Creation**: User profile is created with appropriate role
4. **Redirect**: User is redirected to appropriate dashboard

### Login Flow

1. **Authentication**: User enters credentials
2. **Profile Fetch**: System retrieves user profile with role information
3. **Route Check**: System verifies user has access to requested page
4. **Redirect**: User is redirected to appropriate dashboard if needed

## Route Access

### Student Routes
- `/` - Dashboard
- `/portfolio` - Portfolio management
- `/invest` - Investment tools
- `/stocks` - Stock information
- `/challenges` - Learning challenges
- `/education` - Educational content
- `/lesson/[id]` - Individual lessons
- `/compete` - Competitions
- `/leaderboard` - Leaderboards
- `/profile` - User profile

### Recruiter Routes
- `/employer/dashboard` - Recruiter dashboard
- `/careers` - Job posting
- `/applicants` - Applicant management
- `/company-about-us` - Company profile

### Public Routes
- `/login` - Login page
- `/signup` - Signup page
- `/reset-password` - Password reset

## Components

### Layout Components

1. **RoleBasedLayout** (`components/RoleBasedLayout.tsx`)
   - Main layout wrapper that determines which layout to use
   - Handles authentication checks and route protection

2. **StudentLayout** (`components/StudentLayout.tsx`)
   - Layout for student users
   - Blue color scheme
   - Student-specific navigation

3. **RecruiterLayout** (`components/RecruiterLayout.tsx`)
   - Layout for recruiter users
   - Green color scheme
   - Recruiter-specific navigation

### Updated Components

1. **Sidebar** (`components/Sidebar.tsx`)
   - Now accepts `userType` prop
   - Shows different navigation items based on user type
   - Different color schemes for each user type

2. **Header** (`components/Header.tsx`)
   - Now accepts `userType` and `profile` props
   - Shows different statistics and information based on user type
   - Includes logout functionality

3. **Login Page** (`app/login/page.tsx`)
   - Shows detected user type during signup
   - Provides feedback about what features will be available
   - Redirects users to appropriate dashboard after login

## Utility Functions

### Supabase Utilities (`utils/supabase.js`)

- `getUserTypeFromEmail(email)`: Determines user type from email domain
- `getCurrentUser()`: Gets current user with profile information
- `hasRouteAccess(userType, route)`: Checks if user can access a route
- `signUp(email, password, username)`: Enhanced signup with role detection
- `logIn(email, password)`: Enhanced login with profile fetching

## Testing

### Test Student Account
1. Use an email with `.edu` domain (e.g., `student@harvard.edu`)
2. Sign up and verify you're redirected to student dashboard
3. Try accessing recruiter routes - should be redirected

### Test Recruiter Account
1. Use a work email (e.g., `recruiter@company.com`)
2. Sign up and verify you're redirected to recruiter dashboard
3. Try accessing student routes - should be redirected

## Security Features

- **Row Level Security (RLS)**: Users can only access their own profile data
- **Route Protection**: Users are automatically redirected if they try to access unauthorized routes
- **Email Validation**: User types are determined by email domain
- **Session Management**: Proper session handling with Supabase Auth

## Customization

### Adding New Educational Domains

To add more educational domains, update the `getUserTypeFromEmail` function in `utils/supabase.js`:

```javascript
const eduDomains = [
  '.edu', '.ac.uk', '.edu.au', '.edu.cn', '.ac.in', '.edu.sg',
  'harvard.edu', 'mit.edu', 'stanford.edu',
  // Add your new domains here
  'youruniversity.edu'
];
```

### Adding New Routes

To add new routes, update the route arrays in `utils/supabase.js`:

```javascript
const studentRoutes = [
  '/', '/portfolio', '/invest', '/stocks', '/challenges', '/education', 
  '/lesson', '/compete', '/leaderboard', '/profile',
  '/new-student-route' // Add new routes here
];

const recruiterRoutes = [
  '/employer', '/employer/dashboard', '/careers', '/applicants', '/company-about-us',
  '/new-recruiter-route' // Add new routes here
];
```

## Troubleshooting

### Common Issues

1. **Profile not created**: Check if the database trigger is working properly
2. **Wrong user type**: Verify email domain is in the correct list
3. **Route access denied**: Check if route is in the correct route array
4. **Layout not loading**: Ensure all layout components are properly imported

### Debug Mode

To enable debug mode, you can temporarily modify the `BYPASS_AUTH_FOR_DEV` constant in the layout components, but remember to disable it in production.

## Next Steps

1. **Database Setup**: Run the SQL script in Supabase
2. **Test Accounts**: Create test accounts for both user types
3. **Customization**: Add any additional routes or features specific to your needs
4. **Styling**: Customize the color schemes and layouts as needed
5. **Content**: Add specific content for each user type

The system is now ready to provide separate experiences for students and recruiters while maintaining a shared database structure. 