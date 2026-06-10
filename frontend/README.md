# Vehicle Service Management System

## Overview

Vehicle Service Management System is a full-stack web application developed to manage vehicle repairs, component pricing, issue tracking, invoice generation, payment simulation, and revenue analytics.

The system enables operations users to register components, manage vehicles and issues, generate invoices automatically based on selected repair items, simulate payments, and visualize revenue using interactive charts.

---

## Features

### Authentication

* Admin Login
* Logout Functionality
* Route Protection

### Component Management

* Register Components
* Manage Purchase Price
* Manage Repair Price

### Vehicle Management

* Register Vehicles
* Track Vehicle Details
* Manage Service Status

### Issue Management

* Report Vehicle Issues
* Associate Issues with Vehicles

### Repair Item Management

* Select Components for Repair
* Choose New or Repair Action
* Quantity Management

### Invoice Management

* Automatic Price Calculation
* Labor Charge Management
* Invoice Generation
* Payment Simulation

### Revenue Analytics

* Daily Revenue
* Monthly Revenue
* Yearly Revenue
* Revenue Charts using Recharts

### Dashboard

* Total Components
* Total Vehicles
* Total Issues
* Total Repair Items
* Total Invoices
* Revenue Summary

---

## Technology Stack

### Backend

* Python
* Django
* Django REST Framework
* SQLite

### Frontend

* React.js
* Vite
* Axios
* React Router
* Bootstrap
* Recharts

---

## Project Structure

```text
fyn-project/
│
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── screenshots/
│
└── README.md
```

---

## Setup Instructions

### Backend Setup

```bash
cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

python manage.py migrate

python manage.py runserver
```

Backend runs at:

```text
http://127.0.0.1:8000
```

---

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

## Login Credentials

```text
Username: admin
Password: admin123
```

---

## API Endpoints

### Components

```text
GET    /api/components/
POST   /api/components/
```

### Vehicles

```text
GET    /api/vehicles/
POST   /api/vehicles/
```

### Issues

```text
GET    /api/issues/
POST   /api/issues/
```

### Repair Items

```text
GET    /api/repair-items/
POST   /api/repair-items/
```

### Invoices

```text
GET    /api/invoices/
POST   /api/invoices/
POST   /api/invoices/{id}/pay/
```

### Revenue

```text
GET /api/revenue/
```

### Authentication

```text
POST /api/login/
```

---

## Future Enhancements

* JWT Authentication
* Email Notifications
* Service History Tracking
* Customer Portal
* PDF Invoice Generation

---

## Author

Lokeswari Busam

Full Stack Developer


## Screenshots

### Login Page

The login page provides secure access to the Vehicle Service Management System using Django authentication credentials.

![Login Page](screenshots/login.png)

---

### Dashboard

The dashboard provides a quick overview of the system including:

* Total Components
* Total Vehicles
* Total Issues
* Total Repair Items
* Total Invoices
* Total Revenue

![Dashboard](screenshots/dashboard.png)

---

### Components Management

The Components module allows operations users to:

* Register new components
* Manage purchase pricing
* Manage repair pricing
* Edit existing components
* Delete components

![Components](screenshots/components.png)

---

### Vehicle Management

The Vehicle module allows users to:

* Register vehicles
* Store owner information
* Track vehicle type
* Monitor repair status
* Update and delete vehicle records

![Vehicles](screenshots/vehicles.png)

---

### Issue Management

The Issues module enables users to:

* Create vehicle-related issues
* Associate issues with vehicles
* Track repair requirements
* Update and delete issue records

![Issues](screenshots/issues.png)

---

### Repair Items Management

The Repair Items module allows users to:

* Select vehicle issues
* Choose components
* Decide between:

  * New Component
  * Repair Existing Component
* Specify quantity
* Edit and delete repair items

![Repair Items](screenshots/repair-items.png)

---

### Invoice Management

The Invoice module provides:

* Automatic invoice generation
* Labor charge management
* Total amount calculation
* Payment simulation
* Payment status tracking
* Edit and delete invoice records

![Invoices](screenshots/invoices.png)

---

### Revenue Analytics

The Revenue Analytics module visualizes:

* Daily Revenue
* Monthly Revenue
* Yearly Revenue
* Business performance trends

Interactive charts are implemented using Recharts.

![Revenue](screenshots/revenue.png)

---

### Authentication

The application includes:

* Secure Login
* Logout Functionality
* Route Protection
* Django Authentication Integration

Default Credentials:

Username: admin

Password: admin123


