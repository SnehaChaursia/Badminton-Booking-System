# Badminton Court Booking System (MERN Stack)

## Overview

This is a a Badminton Court Booking System built using the MERN (MongoDB, Express.js, React.js, Node.js) stack. It allows users to book badminton courts, optionally add equipment and coaches, manage bookings, and provides an admin panel for managing resources and pricing rules. The system is designed with a modern, responsive UI and includes atomic transaction handling for reliable bookings.

## Features

*   **User Authentication & Authorization:**
    *   User registration and login.
    *   JWT-based authentication.
    *   Admin role with restricted access to management features.
*   **Court Management (Admin):**
    *   Add, edit, and delete badminton courts.
    *   Specify court type (indoor/outdoor) and base pricing.
*   **Equipment Management (Admin):**
    *   Add, edit, and delete equipment (e.g., rackets, shoes).
    *   Manage total and available stock, and pricing per unit.
*   **Coach Management (Admin):**
    *   Add, edit, and delete coaches.
    *   Define hourly rates and availability schedules.
*   **Time Slot Management (Admin):**
    *   Generate time slots for courts over a date range with specified intervals.
    *   Delete individual time slots.
*   **Dynamic Pricing Engine (Admin):**
    *   Create and manage flexible pricing rules (percentage, fixed amount adjustments).
    *   Rules can apply to courts, equipment, coaches, or entire bookings.
    *   Rules are prioritized for stacking.
*   **Booking System (User & Admin):**
    *   View available courts, dates, and time slots.
    *   Select optional equipment and coaches.
    *   Atomic booking: Ensures all selected resources are available and booked simultaneously, or the entire transaction fails.
    *   Concurrency handling to prevent double bookings.
    *   Admin can view all bookings and update their status (confirm, cancel, complete).
*   **Responsive and Modern UI:**
    *   Built with React.js and React-Bootstrap.
    *   Consistent dark theme with yellow accents for a professional look.
    *   Dedicated Home, About Us, and Contact Us pages.
*   **Robust Error Handling:** Frontend and backend include mechanisms for displaying clear error and success messages.

## Technology Stack

*   **Frontend:**
    *   React.js
    *   React-Bootstrap (for UI components)
    *   Axios (for API calls)
    *   React Router DOM (for navigation)
    *   React Datepicker
*   **Backend:**
    *   Node.js
    *   Express.js (for RESTful API)
    *   Mongoose (for MongoDB ODM)
    *   jsonwebtoken (for JWT authentication)
    *   bcryptjs (for password hashing)
    *   dotenv (for environment variables)
*   **Database:**
    *   MongoDB (NoSQL Database)

## Setup Instructions

### Prerequisites

*   Node.js (v18 or higher recommended)
*   npm (Node Package Manager)
*   MongoDB (v5.0 or higher recommended, configured as a **replica set** for transactions)

### 1. MongoDB Replica Set Setup (Crucial for Transactions)

Your local MongoDB instance **must** be running as a replica set to support atomic transactions. Follow these steps in your system's terminal:

**A. Stop All Existing MongoDB Processes:**

1.  Open a **new terminal window/tab**.
2.  Find any running `mongod` processes:
    ```bash
    ps aux | grep mongod
    ```
    Note the PID (Process ID) for each `mongod` process.
3.  Kill each process:
    ```bash
    kill <PID>
    ```
    (Replace `<PID>` with the actual number. Repeat for all `mongod` processes).
4.  Verify no `mongod` processes are running: `ps aux | grep mongod`

**B. Create Data Directory:**

1.  In the same terminal, create a directory for your replica set data:
    ```bash
    mkdir -p /data/db/rs0
    ```
    (You can choose a different path, just remember it).

**C. Start MongoDB as a Replica Set:**

1.  In the **same terminal window from Step 1**, start MongoDB with the replica set option. **Leave this terminal window OPEN and RUNNING.**
    ```bash
    mongod --port 27017 --dbpath /data/db/rs0 --replSet rs0 --bind_ip 0.0.0.0
    ```
    You should see logs indicating MongoDB is starting and is part of a replica set.

**D. Initiate the Replica Set:**

1.  Open **ANOTHER new terminal window/tab**.
2.  Connect to the MongoDB shell:
    ```bash
    mongo --port 27017
    ```
3.  Inside the `mongo` shell, initiate the replica set (you only need to do this **once** for a new replica set):
    ```javascript
    rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] })
    ```
    You should see `{ "ok" : 1 }` on success.
4.  Type `exit` to leave the `mongo` shell.

### 2. Backend Setup (`badminton-booking/server`)

1.  **Navigate to the backend directory:**
    ```bash
    cd /home/sneha/ProjectAssig./badminton-booking/server
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Create a `.env` file:**
    *   In the `/home/sneha/ProjectAssig./badminton-booking/server` directory, create a file named `.env`.
    *   Add your MongoDB URI and a JWT secret key:
        ```env
        MONGODB_URI=mongodb://localhost:27017/badminton-booking?replicaSet=rs0 # Ensure ?replicaSet=rs0 is included
        JWT_SECRET=YOUR_SUPER_SECRET_JWT_KEY_HERE # Replace with a strong, random key
        ```
        **Note:** The `?replicaSet=rs0` in the `MONGODB_URI` is crucial for Mongoose to recognize the replica set and enable transactions.
4.  **Start the backend server:**
    ```bash
    node server.js
    ```
    You should see "MongoDB connected" and "Server running on port 5000" (or your specified port).

### 3. Frontend Setup (`badminton-booking/client`)

1.  **Open a new terminal window/tab.**
2.  **Navigate to the frontend directory:**
    ```bash
    cd /home/sneha/ProjectAssig./badminton-booking/client
    ```
3.  **Install dependencies:**
    ```bash
    npm install
    ```
4.  **Start the frontend development server:**
    ```bash
    npm start
    ```
    This will open the application in your browser at `http://localhost:3000`.

## Usage

1.  **Register as an Admin:**
    *   Go to `http://localhost:3000/register`.
    *   Fill in details and **check the "Register as Admin" checkbox**.
    *   Log in with this admin account. The "Admin Panel" link should now be visible in the navigation bar.

2.  **Admin Panel (Access via `/admin` or navbar link):**
    *   **Manage Courts:** Add courts (e.g., `Test Court`, `Indoor`, `Base Price: 60`).
    *   **Manage Equipment:** Add equipment (e.g., `Test Racket`, `Total Stock: 10`, `Base Price Per Unit: 20`).
    *   **Manage Coaches:** Add coaches (e.g., `Test Coach`, `Email: test@example.com`, `Hourly Rate: 100`). Define their availability.
    *   **Manage Time Slots:** Select a court and generate time slots for a date range.
    *   **Manage Pricing Rules:** (Optional) Add dynamic pricing rules if needed.
    *   **View All Bookings:** See current bookings.

3.  **Book a Court (Access via `/book` or navbar link):**
    *   Select a court, date, and an available time slot.
    *   Optionally add equipment and a coach.
    *   The "Total Price" will update.
    *   Click "Confirm Booking".
    *   **Note:** The frontend currently has a *dummy* booking confirmation to demonstrate the UI. For real backend booking with atomic transactions, ensure your MongoDB replica set is fully operational and the commented-out `axios.post` call in `BookingPage.js` is re-enabled.

4.  **Explore other pages:** Visit the "Home," "About Us," and "Contact Us" pages for general information and UI demonstration.

## UI Styling

The application uses a consistent dark theme (`black`, `dark grey`) with `yellow` accents and `white` text. This is configured globally in `client/src/App.css` and ensures a modern, professional look across all components. Bootstrap Icons and the Montserrat font are also integrated.

---