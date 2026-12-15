# PlacementTrack – Job Application Tracker

A MERN-stack web application that helps students and job seekers organize, track, and manage their job applications throughout the placement and recruitment process.

## 1. Project Overview

PlacementTrack is a web-based job application management system designed to simplify the process of tracking multiple job opportunities.

During placement preparation, students often apply to several companies and find it difficult to remember application details, recruitment stages, deadlines, and updates.

PlacementTrack provides a centralized dashboard where users can manage their applications, monitor their progress, and keep track of important recruitment information.

## Application Preview

### PlacementTrack Dashboard

The dashboard provides a centralized view of job applications, application statistics, recruitment statuses, and deadlines.

![PlacementTrack Dashboard](docs/screenshots/dashboard.png)

## 2. Key Features

- **Dashboard:** View application statistics and track overall application progress.
- **Application Management:** Add, view, edit, and delete job applications.
- **Application Status Tracking:** Track recruitment progress using application statuses.
- **Search:** Find applications using company and other application details.
- **Status Filtering:** Filter applications based on their recruitment status.
- **Deadline Tracking:** Store and view application deadlines.
- **Form Validation:** Validate required fields and prevent invalid input.
- **Persistent Storage:** Store application information in MongoDB.
- **Responsive Interface:** Clean dashboard interface for managing applications.

## 3. Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS |
| Icons | Lucide React |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API Communication | REST API |
| Development Tools | VS Code, Git, GitHub |
| AI Development Tool | CodeZero |

## 4. Application Architecture

PlacementTrack follows a client-server architecture using the MERN stack.

```text
                PLACEMENTTRACK
                       |
          +------------+------------+
          |                         |
       Frontend                  Backend
        React                   Node.js
         Vite                   Express.js
          |                         |
          |       REST API          |
          +-------------------------+
                                    |
                                Mongoose
                                    |
                                MongoDB
```

### Architecture Components

**Frontend – React.js**
- Displays the dashboard and application information.
- Handles user interactions and form validation.
- Sends HTTP requests to the backend API.
- Updates the interface based on API responses.

**Backend – Node.js and Express.js**
- Provides REST API endpoints.
- Handles application creation, retrieval, updating, and deletion.
- Validates incoming application data.
- Handles errors and invalid requests.

**Database – MongoDB**
- Stores application records.
- Maintains application details and recruitment statuses.
- Provides persistent data storage through Mongoose.

## 5. Project Structure

```text
PlacementTrack/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   └── applicationController.js
│   │
│   ├── middleware/
│   │   └── errorMiddleware.js
│   │
│   ├── models/
│   │   └── Application.js
│   │
│   ├── routes/
│   │   └── applicationRoutes.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## 6. Installation and Setup

Follow these steps to run PlacementTrack locally.

### Prerequisites

Install the following:

- Node.js and npm
- MongoDB Community Server
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/Rathandeep/PlacementTrack.git
cd PlacementTrack
```

### Step 2: Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/placementtrack
```

Make sure your MongoDB service is running.

### Step 3: Start the Backend

```bash
npm run dev
```

The backend API will run at:

`http://localhost:5000`

### Step 4: Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

### Step 5: Start the Frontend

```bash
npm run dev
```

Open the application in your browser:

`http://localhost:5173`

## 7. API Documentation

The backend exposes REST API endpoints for managing job applications.

**Base URL:**

`http://localhost:5000/api/applications`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/applications` | Retrieve all applications |
| POST | `/api/applications` | Create a new application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

### Example Application Object

```json
{
  "company": "Infosys",
  "role": "System Engineer",
  "location": "Bangalore",
  "package": 4.5,
  "status": "Applied",
  "deadline": null,
  "notes": "Campus recruitment"
}
```

### API Health Check

`GET /api/health`

Used to check whether the backend API is running.

## 8. Backend Improvements and Error Handling

The backend was improved with the help of CodeZero to strengthen data validation, request handling, and error management.

### Implemented Improvements

**1. Field Whitelisting**
- Only approved application fields are accepted during create and update operations.
- Prevents unexpected fields from being stored through incoming requests.

**2. MongoDB ObjectId Validation**
- Validates application IDs before update and delete operations.
- Returns HTTP 400 for invalid IDs.

**3. Centralized Error Handling**
- Handles validation errors, invalid IDs, database errors, and unexpected server errors.
- Logs detailed errors on the server side.
- Returns safer error messages to API clients.

**4. Unknown API Route Handling**
- Added a 404 handler for unknown API routes.
- Returns a consistent error response when a requested route does not exist.

## 9. Testing and Verification

The application was manually tested after implementing the backend improvements.

| Test Case | Expected Result | Outcome |
|---|---|---|
| API health check | Successful API response | Passed |
| Unknown API route | HTTP 404 response | Passed |
| Retrieve applications | Existing records returned | Passed |
| Invalid application ID | HTTP 400 response | Passed |
| Invalid ID error message | Correct error message returned | Passed |
| Field whitelisting | Unexpected fields ignored | Passed |
| Delete test application | Successful deletion | Passed |
| Add application through UI | Application created | Passed |
| Edit application through UI | Application updated | Passed |
| Change application status | Status updated | Passed |
| Search applications | Matching results displayed | Passed |
| Delete application through UI | Application deleted | Passed |

**Note:** These are manual verification results. Automated test-suite execution has not been claimed.

## 10. CodeZero Usage and Development Activities

CodeZero was used as an AI-assisted development tool during the development and improvement of PlacementTrack.

The following activities were performed:

### Activity 1 – Project Architecture and Code Quality Review

- Asked CodeZero to inspect the existing project structure and code quality.
- Reviewed the frontend and backend organization.
- Identified areas for improvement, including the large frontend component and API configuration.
- Independently reviewed the suggestions before deciding what to implement.

**Outcome:** Identified improvement opportunities without modifying the project during the review.

### Activity 2 – Backend Validation and Error Handling Review

- Asked CodeZero to inspect backend controllers, routes, middleware, and database models.
- Reviewed potential issues involving unrestricted request fields, invalid MongoDB IDs, and error handling.
- Evaluated the recommendations and rejected unnecessary schema changes.

**Outcome:** Prepared a focused backend improvement plan.

### Activity 3 – Backend Security and Reliability Improvements

- Used CodeZero to implement field whitelisting.
- Added MongoDB ObjectId validation for update and delete operations.
- Improved centralized error handling.
- Added a 404 handler for unknown API routes.
- Reviewed the proposed implementation before approving it.

**Outcome:** Implemented four backend improvements while preserving existing CRUD functionality.

### Activity 4 – Independent Testing and Verification

- Restarted and tested the backend API.
- Verified health-check and unknown-route responses.
- Tested application retrieval and invalid ObjectId handling.
- Verified that unexpected request fields were ignored.
- Tested frontend create, edit, status update, search, and delete operations.

**Outcome:** Confirmed that the implemented backend changes worked and that the existing frontend functionality remained operational.

### How CodeZero Helped

CodeZero assisted with code inspection, identifying potential issues, preparing implementation plans, and applying approved backend changes.

I independently reviewed its recommendations, approved the implementation, ran manual API tests, and verified the application through the frontend.

## 11. Future Enhancements

Potential improvements for future versions include:

- User authentication and individual dashboards.
- Resume and document upload.
- Recruitment reminders and notifications.
- Advanced analytics and application statistics.
- Cloud deployment.
- Automated backend and frontend testing.

## 12. Repository

**GitHub:** https://github.com/Rathandeep/PlacementTrack

---

**Project:** PlacementTrack – Job Application Tracker  
**Development Approach:** MERN Stack with AI-assisted development  
**AI Development Tool:** CodeZero  
**Project Type:** Full-Stack Web Application
