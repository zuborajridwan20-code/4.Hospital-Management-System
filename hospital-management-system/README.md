# CarePoint — Hospital Management System

A full-stack Hospital Management System built with **HTML, CSS, JavaScript, Node.js, Express and MongoDB**.

## Features

- Admin registration and login with hashed passwords and JWT authentication
- Dashboard statistics: patients, doctors, appointments and paid revenue
- Patient CRUD, search by name / patient ID / phone
- Doctor CRUD
- Appointment scheduling, status updates and deletion
- Billing creation, payment status updates and deletion
- Department creation and management
- Responsive dashboard for desktop, tablet and mobile
- REST API protected by JWT authentication

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token, bcryptjs |

## Requirements

- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection
- npm

## Installation

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` and rename the copy to `.env`.
5. Update `MONGODB_URI` and set a long random `JWT_SECRET`.
6. Start MongoDB if using a local database.
7. Create the first admin account by sending this request:

   **POST** `http://localhost:5000/api/auth/register`

   JSON body:

   ```json
   {
     "name": "Hospital Admin",
     "email": "admin@hospital.com",
     "password": "ChangeMe123!"
   }
   ```

   Use your own strong password. Registration is open in this starter project; restrict it to administrators before deploying publicly.

8. Start the application:

   ```bash
   npm run dev
   ```

9. Open `http://localhost:5000` in your browser and sign in using the account you registered.

## Main API endpoints

All endpoints except registration and login require:

`Authorization: Bearer YOUR_JWT_TOKEN`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register admin/staff |
| POST | `/api/auth/login` | Login |
| GET | `/api/health` | API health check |
| GET, POST | `/api/patients` | List / create patients |
| PUT, DELETE | `/api/patients/:id` | Update / delete patient |
| GET, POST | `/api/doctors` | List / create doctors |
| PUT, DELETE | `/api/doctors/:id` | Update / delete doctor |
| GET, POST | `/api/appointments` | List / create appointments |
| PATCH | `/api/appointments/:id/status` | Update appointment status |
| DELETE | `/api/appointments/:id` | Delete appointment |
| GET, POST | `/api/billing` | List / create bills |
| PATCH | `/api/billing/:id/payment` | Update payment status |
| DELETE | `/api/billing/:id` | Delete bill |
| GET, POST | `/api/departments` | List / create departments |
| DELETE | `/api/departments/:id` | Delete department |

## Project structure

```text
hospital-management-system/
├── public/
│   ├── css/style.css
│   ├── js/app.js
│   └── index.html
├── src/
│   ├── middleware/auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Patient.js
│   │   ├── Doctor.js
│   │   ├── Appointment.js
│   │   ├── Bill.js
│   │   └── Department.js
│   └── routes/
│       ├── authRoutes.js
│       ├── patientRoutes.js
│       ├── doctorRoutes.js
│       ├── appointmentRoutes.js
│       ├── billingRoutes.js
│       └── departmentRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Important security notes before production

This is an educational portfolio starter, not a certified clinical records platform. Before using real patient information or deploying publicly:

- Restrict account registration and add role-based permissions.
- Use HTTPS, secure cookies or carefully managed tokens, rate limiting and stronger request validation.
- Add audit logs, backups, access controls and data-retention policies.
- Protect sensitive patient information and comply with applicable privacy and healthcare laws.
- Do not commit `.env`, real patient records, passwords or secrets to GitHub.

## GitHub upload

```bash
git init
git add .
git commit -m "Initial Hospital Management System"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/hospital-management-system.git
git push -u origin main
```

## License

MIT — use, modify and learn from this project.
