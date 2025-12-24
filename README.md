# College ERP System

A comprehensive College ERP application with Student, Teacher, Admin, Examination Cell, Library, and HR portals.

## Technology Stack

- **Backend**: Java Spring Boot 3.2.0
- **Frontend**: React 18 with TypeScript
- **Database**: MySQL 8.0+
- **Build Tool**: Maven (Backend), Vite (Frontend)

## Features

### Core Modules
- Authentication & Authorization (JWT-based)
- User Management (Students, Teachers, Admins)
- Student Portal (Dashboard, Courses, Attendance, Schedule)
- Teacher Portal (Dashboard, Lecture Management, Document Upload)
- Admin Portal (User Management, System Configuration)
- Library Management (Book Issue/Return/Renewal, Newspaper Entry, Lost Books, Fines)
- Examination Cell (Exam Planning, Forms, Admit Cards, Results, Revaluation)
- HR Portal (Employee Management, Leave, Payroll, Performance Appraisal)
- Notification System (Real-time, Email via Zoho SMTP)
- Assignment & Grade Management
- Analytics & Reporting (Excel Export using Apache POI)
- Audit Logging
- Mobile Responsive UI

## Setup Instructions

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Configure database in `src/main/resources/application.properties`:
   - Update MySQL connection URL, username, and password
   - Configure Zoho SMTP settings for email

3. Build and run:
```bash
mvn clean install
mvn spring-boot:run
```

Backend will run on `http://localhost:8080`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## Database

The application uses Flyway for database migrations. Tables will be created automatically on first run.

## API Documentation

Swagger UI is available at `http://localhost:8080/swagger-ui.html` when the backend is running.

## AWS Deployment

### Backend Deployment
1. Build JAR: `mvn clean package`
2. Deploy to EC2 or Elastic Beanstalk
3. Configure environment variables (DB credentials, JWT secret, Zoho SMTP)
4. Use `application-aws.properties` for production config

### Frontend Deployment
1. Build: `npm run build`
2. Deploy `dist` folder to S3 + CloudFront or serve from EC2

### Database
- Use AWS RDS MySQL instance
- Update connection string in `application-aws.properties`

## Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Password encryption (BCrypt)
- CORS configuration
- Input validation
- Audit logging for sensitive operations

## Mobile Responsive

The frontend is built with mobile-first approach and is fully responsive across all device sizes (mobile, tablet, desktop).

## File Storage

Documents are stored on local filesystem of the EC2 instance in the `uploads` directory, organized by module.

## Reporting

All reports can be viewed on-screen and exported to Excel format using Apache POI.
