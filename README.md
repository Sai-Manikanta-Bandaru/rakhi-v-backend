# Attendance Backend

Node.js + Express + MongoDB (Mongoose) backend with IST timezone handling and month/year based reports.

## Stack
- Node.js
- Express
- MongoDB + Mongoose
- moment-timezone (IST)

## Folder Structure
- server.js
- config/db.js
- models/Employee.js
- models/Attendance.js
- controllers/*
- routes/*
- utils/dateUtils.js

## Setup
1. Ensure MongoDB is installed and the Windows service is running (MongoDB Server).
2. Install dependencies:

```bash
npm install
```

## Run
- Development (auto-restart):

```bash
npm run dev
```

- Production:

```bash
npm start
```

Server runs on http://localhost:5000.

## Endpoints
- Employees
  - POST /employees
    - Body: { "name": "Alice" }
  - GET /employees

- Attendance
  - POST /attendance
    - Body example (workday):
      ```json
      {
        "date": "2025-12-01",
        "isHoliday": false,
        "attendance": [
          {
            "employeeId": "<EmployeeObjectId>",
            "startTime": "2025-12-01T09:00:00.000Z",
            "endTime": "2025-12-01T17:30:00.000Z"
          }
        ]
      }
      ```
    - Body example (holiday):
      ```json
      {
        "date": "2025-12-25",
        "isHoliday": true,
        "holidayReason": "Christmas"
      }
      ```
  - GET /attendance/report?month=12&year=2025

## Notes
- Attendance is stored one document per day (`date` unique, normalized to IST start-of-day).
- Hours are calculated from `startTime` to `endTime` and summarized per employee.
- Holiday records override attendance for that day.
