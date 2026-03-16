# Job Application Tracker

A full-stack web application for tracking job applications with status management and note-taking capabilities. Built with a clean, minimal design inspired by Apple's UI.

## Description

This job application tracker helps you organize and manage your job search by allowing you to track applications, update their status, and add notes for each application. Perfect for keeping your job hunt organized and professional.

## Tech Stack

- **Backend**: Node.js + Express.js
- **Templating**: EJS (Embedded JavaScript)
- **Database**: PostgreSQL
- **Frontend**: HTML + CSS + Vanilla JavaScript
- **Styling**: Apple-inspired minimal design

## Features

- ✅ Add, edit, and delete job applications
- ✅ Rich text editor for job descriptions (bold, italic, lists, links)
- ✅ Track job description and application source
- ✅ Status tracking per application (Applied, Interview, Offer, Rejected)
- ✅ Notes/comments section per application
- ✅ Filter applications by status
- ✅ Quick status update from detail view
- ✅ Clean, responsive UI with color-coded status badges
- ✅ Dashboard view with all applications
- ✅ Detailed view for each application

## Prerequisites

Before running this application, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [PostgreSQL](https://www.postgresql.org/) (v12 or higher)
- npm (comes with Node.js)

## Database Schema

The application uses two main tables:

### `applications` table
- `id` (SERIAL PRIMARY KEY)
- `company` (VARCHAR)
- `role` (VARCHAR)
- `description` (TEXT) - Optional job description
- `source` (VARCHAR) - Where you found the job (LinkedIn, Indeed, etc.)
- `link` (TEXT) - URL to the job posting
- `date_applied` (DATE)
- `status` (VARCHAR) - Must be one of: Applied, Interview, Offer, Rejected
- `created_at` (TIMESTAMP)

### `notes` table
- `id` (SERIAL PRIMARY KEY)
- `application_id` (INTEGER, FOREIGN KEY)
- `content` (TEXT)
- `created_at` (TIMESTAMP)

## Project Structure

```
/project-root
  /public
    /css
      style.css           # Apple-inspired CSS styling
  /views
    layout.ejs           # Base layout template
    index.ejs            # Dashboard view
    new.ejs              # Add new application form
    show.ejs             # Single application detail view
    edit.ejs             # Edit application form
  /routes
    applications.js      # Application routes and logic
  /db
    schema.sql          # Database schema
    db.js               # Database connection module
  app.js                # Main Express application
  .env                  # Environment variables
  package.json          # Project dependencies
  README.md             # This file
```

## How to Run Locally

### 1. Clone or Download the Project

```bash
cd jobTracker
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up PostgreSQL Database

First, create a new PostgreSQL database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE job_tracker;

# Exit psql
\q
```

Then, run the schema file to create the tables:

```bash
psql -U postgres -d job_tracker -f db/schema.sql
```

**If you already have an existing database**, run the migration instead:

```bash
psql -U postgres -d job_tracker -f db/migration_add_description_source.sql
```

### 4. Configure Environment Variables

Edit the `.env` file and update the `DATABASE_URL` with your PostgreSQL credentials:

```
DATABASE_URL=postgresql://your_username:your_password@localhost:5432/job_tracker
PORT=3000
```

### 5. Start the Application

```bash
# Production mode
npm start

# Development mode (with auto-restart on file changes)
npm run dev
```

### 6. Access the Application

Open your browser and navigate to:

```
http://localhost:3000
```

## Routes

| Method | Route                          | Description                    |
|--------|--------------------------------|--------------------------------|
| GET    | `/`                            | Dashboard with all applications|
| GET    | `/applications/new`            | Form to add new application    |
| POST   | `/applications`                | Submit new application         |
| GET    | `/applications/:id`            | View single application        |
| GET    | `/applications/:id/edit`       | Edit application form          |
| POST   | `/applications/:id/update`     | Save application edits         |
| POST   | `/applications/:id/delete`     | Delete application             |
| POST   | `/applications/:id/notes`      | Add note to application        |

## UI Design

The application features a minimal, clean design with:

- **Colors**: White/light gray backgrounds with blue (#0071e3) accents
- **Typography**: System fonts (SF Pro/system-ui) for native feel
- **Components**: Rounded corners, subtle shadows, smooth transitions
- **Status Badges**: Color-coded badges (Blue: Applied, Orange: Interview, Green: Offer, Red: Rejected)
- **Responsive**: Works seamlessly on desktop and mobile devices

## Error Handling

The application includes:

- 404 error page for invalid routes
- 500 error page for server errors
- Database connection error handling
- Form validation

## Development

To run the app in development mode with auto-restart:

```bash
npm run dev
```

This uses `nodemon` to automatically restart the server when file changes are detected.

## Future Enhancements

Potential features for future versions:

- User authentication and accounts
- Search and filter functionality
- Application statistics and analytics
- Email reminders for follow-ups
- File attachments (resume, cover letter)
- Export data to CSV/PDF

## License

ISC

## Author

Built with Node.js, Express, PostgreSQL, and EJS.
