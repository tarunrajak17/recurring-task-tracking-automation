# Recurring Task Tracking & Escalation Automation

![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)
![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-Automation-blue)
![Google Sheets](https://img.shields.io/badge/Google%20Sheets-Database-green)
![Project](https://img.shields.io/badge/Project-Portfolio-purple)

A Google Sheets and Google Apps Script-based automation system designed to manage recurring tasks, track employee submissions, monitor pending work, and escalate overdue tasks to management.

## Project Overview

This project automates task management and reporting for teams. Employees can submit task completion details through a Google Form, while managers can monitor task statuses and receive automated email alerts for pending tasks.

## Key Features

- **Task Management:** Centralized Task Master for managing employee tasks.
- **Recurring Task Setup:** Supports daily, weekly, 15-day and 30-day task schedules.
- **Employee Task Tracking:** Tracks pending and completed tasks.
- **Task Completion Submission:** Google Form-based completion and proof submission.
- **Completion History:** Records employee details, timestamps and proof.
- **Manager Dashboard:** Provides task status visibility.
- **Pending Task Alerts:** Sends email notifications to managers for overdue tasks.
- **Leadership Escalation:** Escalates unresolved pending tasks.
- **Duplicate Protection:** Prevents duplicate completion processing.
- **Time-driven Automation:** Uses Google Apps Script triggers to run background checks.

## UI Preview


### Employee View
https://drive.google.com/file/d/1JFgHitV7fYlBAT9J0SUvFWLLMDJMfWPG/view?usp=drive_link

### Manager Dashboard
https://drive.google.com/file/d/1KksQrt1hXsQsL3tKRsHweALgv7HhApDf/view?usp=drive_link

### Task Master
https://drive.google.com/file/d/1KbO-68vjA--R5jmMXCQYsiCh77ffGdaH/view?usp=drive_link

### Completion Log
 https://drive.google.com/file/d/1nbSGlgFFdaX-4ftwoQS8OQsq4utC6EVw/view?usp=drive_link
## Technology Stack

- Google Sheets
- Google Apps Script
- Google Forms
- JavaScript
- Gmail Notifications
- Time-driven Triggers

## System Architecture

## 🏗️ System Architecture

```mermaid
flowchart TB
    A(["📋 Task Master<br/>Google Sheets"]) --> B["⚙️ Google Apps Script<br/>Automation Engine"]

    B --> C["👨‍💻 Employee View"]
    C --> D["📝 Google Form<br/>Task Completion Submission"]

    D --> E{"🔍 Submission Validation"}

    E -->|Valid| F["✅ Update Task Status"]
    E -->|Duplicate / Invalid| G["🛑 Prevent Duplicate Entry"]

    F --> H[("📊 Completion Log")]
    F --> I["📈 Manager Dashboard"]

    B --> J["⏰ Pending Task Monitor"]
    J --> K["📧 Manager Alert"]
    K --> L["🚨 Leadership Escalation"]

    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:2px
    classDef process fill:#ede9fe,stroke:#7c3aed,color:#4c1d95,stroke-width:2px
    classDef output fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:2px
    classDef alert fill:#fee2e2,stroke:#dc2626,color:#7f1d1d,stroke-width:2px

    class A,C,D input
    class B,E,F,G,J process
    class H,I output
    class K,L alert
```


## Google Sheets Structure

|      Sheet        |          Purpose             |
|-------------------|------------------------------|
| Task_Master       | Stores task definitions      |
| Employee_View     | Tracks employee tasks        |
| Completion_Log    | Stores completion history    | 
| Manager_Dashboard | Displays task status         |
| Escalation_Log    | Tracks alerts and escalation |
| Settings          | Stores automation settings   |
| Form Responses 1  | Stores employee submissions  |

## Automation Workflow

1. Tasks are configured in the Task Master.
2. Initial task cycles are generated.
3. Employees submit completion details through Google Forms.
4. Apps Script processes submissions.
5. Employee and manager dashboards are updated.
6. Completion details are recorded in the Completion Log.
7. Pending tasks are checked automatically.
8. Managers receive overdue task alerts.
9. Unresolved tasks are escalated to leadership.

## Project Links

- **Live Web App:** (https://script.google.com/macros/s/AKfycbwAb47c8lesimQKhj51gN27moaWrsbzN78xAjLZdsb_RTTBruI7_fcr-1w3SmcbVviI9A/exec).
- **Google Sheets:** https://docs.google.com/spreadsheets/d/138S0czs5E4HhgFUWgYMsA_5fqX8z8djhP0PpG5h3zzQ/edit?usp=sharing.
- **Google Form:** https://docs.google.com/forms/d/e/1FAIpQLScM3h5Dq_pAkGF7zskuC8uGH1hZoJY3F485rpnQuUYs1TNKZQ/viewform?usp=sharing&ouid=113363092202699706413

## Current Implementation Notes

This is a working automation prototype. The current implementation includes task tracking, form-based completion processing, dashboard updates, manager notifications, leadership escalation and duplicate submission handling.

Automatic next-cycle generation after completion and a fully verified manager acknowledgement workflow are not yet implemented.
