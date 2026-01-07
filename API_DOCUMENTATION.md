# School Records Management System - API Documentation

## Database Setup

The system uses PostgreSQL. Make sure you have PostgreSQL installed and create a database:

```sql
CREATE DATABASE school_management;
```

Update your `.env` file with database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=school_management
JWT_SECRET=your-secret-key-here
PORT=3000
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## User Roles

- **ADMIN**: Full system access
- **TEACHER**: Can manage classes and enrollments, register students
- **STUDENT**: Can view their own enrollments

## API Endpoints

### Authentication (`/auth`)

#### POST `/auth/login`
Public endpoint - Login for any user type
- **Body**: `{ "email": "string", "password": "string" }`
- **Response**: `{ "access_token": "string" }`

#### POST `/auth/register-admin`
Public endpoint - Register first admin (should be restricted in production)
- **Body**: `{ "name": "string", "email": "string", "password": "string" }`
- **Response**: User object

#### POST `/auth/register-teacher`
**Requires**: ADMIN role
- **Body**: `{ "name": "string", "email": "string", "password": "string" }`
- **Response**: User object

#### POST `/auth/register-student`
**Requires**: ADMIN or TEACHER role
- **Body**: `{ "name": "string", "email": "string", "password": "string" }`
- **Response**: User object

### Users (`/users`)

#### POST `/users`
**Requires**: ADMIN role
- **Body**: `{ "name": "string", "email": "string", "password": "string", "role": "admin" | "teacher" | "student" }`
- **Response**: User object

#### GET `/users`
**Requires**: ADMIN role
- **Response**: Array of User objects

#### GET `/users/:id`
**Requires**: Authenticated user
- **Response**: User object

#### PATCH `/users/:id`
**Requires**: ADMIN role
- **Body**: Partial User object
- **Response**: Updated User object

#### DELETE `/users/:id`
**Requires**: ADMIN role
- **Response**: void

### Classes (`/classes`)

#### POST `/classes`
**Requires**: ADMIN or TEACHER role
- **Body**: `{ "name": "string", "section": "string", "teacherId": "uuid" }`
- **Response**: Class object

#### GET `/classes`
**Requires**: Authenticated user
- **Response**: Array of Class objects with teacher relations

#### GET `/classes/:id`
**Requires**: Authenticated user
- **Response**: Class object with teacher and enrollments

#### PATCH `/classes/:id`
**Requires**: ADMIN or TEACHER role
- **Body**: Partial Class object
- **Response**: Updated Class object

#### DELETE `/classes/:id`
**Requires**: ADMIN role
- **Response**: void

#### GET `/classes/teacher/my-classes`
**Requires**: TEACHER role
- **Response**: Array of Class objects (for logged-in teacher)

### Enrollments (`/enrollments`)

#### POST `/enrollments`
**Requires**: ADMIN or TEACHER role
- **Body**: `{ "studentId": "uuid", "classId": "uuid", "grade": "string" (optional) }`
- **Response**: Enrollment object

#### GET `/enrollments`
**Requires**: ADMIN or TEACHER role
- **Response**: Array of Enrollment objects

#### GET `/enrollments/student/:studentId`
**Requires**: Authenticated user
- **Response**: Array of Enrollment objects for the student

#### GET `/enrollments/class/:classId`
**Requires**: ADMIN or TEACHER role
- **Response**: Array of Enrollment objects for the class

#### PATCH `/enrollments/:id/grade`
**Requires**: ADMIN or TEACHER role
- **Body**: `{ "grade": "string" }`
- **Response**: Updated Enrollment object

#### DELETE `/enrollments/:id`
**Requires**: ADMIN role
- **Response**: void

## Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `name` (String)
- `email` (String, Unique)
- `password_hash` (String)
- `role` (Enum: admin, teacher, student)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### Classes Table
- `id` (UUID, Primary Key)
- `name` (String)
- `section` (String)
- `teacher_id` (UUID, Foreign Key -> Users)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### Enrollments Table
- `id` (UUID, Primary Key)
- `student_id` (UUID, Foreign Key -> Users)
- `class_id` (UUID, Foreign Key -> Classes)
- `grade` (String, Nullable)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)
- Unique constraint on (student_id, class_id)

## Example Usage

### 1. Register Admin
```bash
POST /auth/register-admin
{
  "name": "Admin User",
  "email": "admin@school.com",
  "password": "password123"
}
```

### 2. Login
```bash
POST /auth/login
{
  "email": "admin@school.com",
  "password": "password123"
}
# Response: { "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
```

### 3. Register Teacher (as Admin)
```bash
POST /auth/register-teacher
Headers: Authorization: Bearer <admin_token>
{
  "name": "Teacher Name",
  "email": "teacher@school.com",
  "password": "password123"
}
```

### 4. Create Class (as Teacher)
```bash
POST /classes
Headers: Authorization: Bearer <teacher_token>
{
  "name": "Mathematics 101",
  "section": "A",
  "teacherId": "<teacher_uuid>"
}
```

### 5. Register Student (as Teacher)
```bash
POST /auth/register-student
Headers: Authorization: Bearer <teacher_token>
{
  "name": "Student Name",
  "email": "student@school.com",
  "password": "password123"
}
```

### 6. Enroll Student (as Teacher)
```bash
POST /enrollments
Headers: Authorization: Bearer <teacher_token>
{
  "studentId": "<student_uuid>",
  "classId": "<class_uuid>",
  "grade": null
}
```

## RBAC Summary

| Endpoint | Public | Student | Teacher | Admin |
|----------|--------|---------|---------|-------|
| POST /auth/login | ✅ | ✅ | ✅ | ✅ |
| POST /auth/register-admin | ✅ | ❌ | ❌ | ❌ |
| POST /auth/register-teacher | ❌ | ❌ | ❌ | ✅ |
| POST /auth/register-student | ❌ | ❌ | ✅ | ✅ |
| GET /users | ❌ | ❌ | ❌ | ✅ |
| POST /users | ❌ | ❌ | ❌ | ✅ |
| GET /classes | ❌ | ✅ | ✅ | ✅ |
| POST /classes | ❌ | ❌ | ✅ | ✅ |
| GET /classes/teacher/my-classes | ❌ | ❌ | ✅ | ❌ |
| POST /enrollments | ❌ | ❌ | ✅ | ✅ |
| GET /enrollments/student/:id | ❌ | ✅* | ✅ | ✅ |
| PATCH /enrollments/:id/grade | ❌ | ❌ | ✅ | ✅ |

*Students can only view their own enrollments

