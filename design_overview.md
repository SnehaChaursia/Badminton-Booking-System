# Badminton Court Booking System: Design Overview

## 1. Introduction

This document outlines the design and architectural approach for a Badminton Court Booking System built using the MERN (MongoDB, Express.js, React.js, Node.js) stack. The system facilitates seamless booking of courts, optional equipment, and coaches, emphasizing atomic transactions, dynamic pricing, and comprehensive admin control.

## 2. Core Architectural Principles

Our design is founded on several key principles to ensure robustness, flexibility, and a positive user experience:

*   **Atomicity:** All booking operations are "all-or-nothing" to maintain data consistency. If any part of a booking (court, equipment, coach) cannot be secured, the entire booking fails and no resources are partially reserved.
*   **Dynamic Pricing:** Pricing is rule-based and administrator-controlled, allowing for flexible adjustments without code changes.
*   **Concurrency Handling:** Mechanisms are in place to prevent double-booking and over-allocation of resources, even under simultaneous user requests.
*   **Admin Control:** A dedicated administrative interface empowers managers to configure resources and pricing, impacting future bookings safely.
*   **Responsive User Interface:** A clear, intuitive, and mobile-friendly frontend guides users through the booking process with real-time feedback.

## 3. Key Entities (Data Models)

The system revolves around the following core entities:

*   **User:** (Mandatory) Stores user credentials and role (e.g., `isAdmin`).
*   **Court:** (Mandatory) Represents a bookable badminton court (e.g., `name`, `type`, `basePrice`).
*   **TimeSlot:** (Mandatory) Specific blocks of time a court is available (e.g., `date`, `startTime`, `endTime`, `isBooked`).
*   **Equipment:** (Optional) Items like rackets or shoes (e.g., `name`, `totalStock`, `availableStock`, `basePricePerUnit`).
*   **Coach:** (Optional) Certified coaches available for booking (e.g., `name`, `hourlyRate`, `availabilitySchedule`).
*   **PricingRule:** (System-level) Defines dynamic pricing adjustments (e.g., `ruleType`, `value`, `priority`, `appliesTo` conditions).
*   **Booking:** (Result) Records a confirmed reservation, linking users, resources, and final price.

## 4. Core Flows & Design Highlights

### 4.1. End-to-End Booking Process (User Flow & Atomic Backend)

The booking process is designed to be intuitive for the user while being resilient on the backend:

1.  **Frontend User Journey:**
    *   **Selection:** User selects a **Court** and **Date**. Available **Time Slots** are displayed, with unavailable ones clearly marked.
    *   **Optional Add-ons:** User can optionally select **Equipment** (with quantity control) and an available **Coach**. Real-time availability updates filter choices.
    *   **Price Feedback:** A dynamic "Booking Summary" panel continuously updates the `Total Price` as selections are made, providing instant cost transparency.
    *   **Confirmation:** A final review precedes clicking "Confirm Booking".
    *   **Feedback:** User receives a clear success or specific error message (e.g., "Court X is no longer available").

2.  **Backend Atomic Transaction & Concurrency:**
    *   **Transaction Initiation:** Upon "Confirm Booking," the backend initiates an **atomic transaction** in MongoDB. This groups all subsequent database operations.
    *   **Resource Locking (Conceptual):** Within this transaction, the system conceptually acquires locks on all selected resources (Court, specific TimeSlots, Equipment quantities, Coach). This prevents other concurrent booking attempts from interfering.
    *   **Critical Re-Check:** A **real-time availability re-check** for *all* selected resources occurs *within the transaction*. This safeguards against changes since the user initially viewed availability.
    *   **Final Pricing:** The dynamic pricing engine re-calculates the final `Total Price` based on the latest active rules, ensuring accuracy.
    *   **Resource Update:** If all checks pass, the system then:
        *   Creates the `Booking` record.
        *   Marks `TimeSlot(s)` as `isBooked: true`.
        *   Decrements `availableStock` for booked `Equipment`.
        *   (Coach availability is implicitly managed through time slot bookings).
    *   **Commit/Rollback:**
        *   **Success:** If all steps complete without error, the transaction is **committed**, making all changes permanent and releasing locks.
        *   **Failure:** If any step fails (e.g., re-check fails, database error), the entire transaction is **rolled back**, undoing all tentative changes, releasing locks, and leaving the database in its original state.

### 4.2. Dynamic Pricing Engine

The pricing mechanism is robust and admin-driven:

1.  **Rule Modeling:** Pricing rules are data-driven, defined by:
    *   `Rule ID`, `Name`, `Status` (active/inactive).
    *   `Type of Rule`: Base Price, Percentage Adjustment, Fixed Amount Adjustment.
    *   `Value`: The actual amount or percentage.
    *   `Priority`: For stacking multiple rules.
    *   `Applicability Conditions`: Criteria (resource type, specific resource, time-based, court attributes, quantity) for when a rule applies.
2.  **Calculation Flow:** The engine iterates through active rules based on priority and applicability, applying adjustments to the base costs of courts, equipment, and coaches, and finally, global booking adjustments.
3.  **Stacking Logic:** Rules are applied sequentially based on their defined priority. Percentage and fixed adjustments are handled distinctly (multiplicative vs. additive).
4.  **Admin Control:** Rules are stored in the database, allowing administrators to Create, Read, Update, and Deactivate rules via the Admin Panel without requiring any code changes or deployments.

### 4.3. Admin Panel Flow

The Admin Panel provides full control over system resources and configurations:

*   **Admin-Controlled Entities:** Courts, Equipment, Coaches, TimeSlot configurations, Pricing Rules.
*   **Actions:** Comprehensive CRUD (Create, Read, Update, Delete/Deactivate) operations for each entity.
*   **Impact Scope:** Admin changes **only affect future bookings**. Existing confirmed bookings remain immutable to ensure data integrity and user consistency.
*   **Safeguards:**
    *   Deletion prevention for entities with future dependencies (e.g., cannot delete a Court with upcoming bookings; instead, it's deactivated).
    *   Validation for stock adjustments (cannot reduce `availableStock` below currently booked quantities).
    *   Confirmation prompts for critical actions.

## 5. Technology Stack

*   **Frontend:** React.js, React-Bootstrap, Axios, React Router DOM, React Datepicker.
*   **Backend:** Node.js, Express.js, Mongoose, jsonwebtoken, bcryptjs, dotenv.
*   **Database:** MongoDB (configured as a replica set).

## 6. Conclusion

This Badminton Court Booking System is designed as a robust, scalable, and user-friendly platform. By leveraging atomic transactions, a flexible pricing engine, and a comprehensive admin interface, it provides a reliable solution for managing sports facility bookings efficiently.
