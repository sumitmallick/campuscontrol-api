# RBAC (Role-Based Access Control) Summary

## System Overview

The School Records Management System implements comprehensive Role-Based Access Control (RBAC) with three user roles:

- **ADMIN**: Full system access
- **TEACHER**: Can manage classes and enrollments, register students
- **STUDENT**: Can view their own enrollments and classes

## Authentication & Registration

### Public Endpoints (No Authentication Required)
- `POST /auth/login` - Login for any user type
- `POST /auth/register-admin` - Register first admin (should be restricted in production)

### Protected Registration Endpoints
- `POST /auth/register-teacher` - **Requires: ADMIN**
- `POST /auth/register-student` - **Requires: ADMIN or TEACHER**

## User Management (`/users`)

All user management endpoints require **ADMIN** role:
- `POST /users` - Create user (any role)
- `GET /users` - List all users
- `GET /users/:id` - Get user details (authenticated users can view any user)
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete user

## Class Management (`/classes`)

### View Classes
- `GET /classes` - **Requires: Authenticated user** (all roles can view)
- `GET /classes/:id` - **Requires: Authenticated user** (all roles can view)

### Create/Update Classes
- `POST /classes` - **Requires: ADMIN or TEACHER**
  - **Security**: Teachers can only create classes for themselves (teacherId must match their own ID)
- `PATCH /classes/:id` - **Requires: ADMIN or TEACHER**
  - **Security**: Teachers can only update their own classes

### Delete Classes
- `DELETE /classes/:id` - **Requires: ADMIN only**

### Teacher-Specific
- `GET /classes/teacher/my-classes` - **Requires: TEACHER**
  - Returns only classes for the logged-in teacher

## Enrollment Management (`/enrollments`)

### Create/Manage Enrollments
- `POST /enrollments` - **Requires: ADMIN or TEACHER**
- `GET /enrollments` - **Requires: ADMIN or TEACHER** (view all enrollments)
- `GET /enrollments/class/:classId` - **Requires: ADMIN or TEACHER**
- `PATCH /enrollments/:id/grade` - **Requires: ADMIN or TEACHER**
- `DELETE /enrollments/:id` - **Requires: ADMIN only**

### View Student Enrollments
- `GET /enrollments/student/:studentId` - **Requires: Authenticated user**
  - **Security**: Students can only view their own enrollments (studentId must match their own ID)
  - Admins and Teachers can view any student's enrollments
- `GET /enrollments/my-enrollments` - **Requires: STUDENT**
  - Convenience endpoint for students to view their own enrollments

## Security Features

### 1. JWT Authentication
- All protected endpoints require a valid JWT token
- Token is obtained via `/auth/login`
- Token contains user ID and role information

### 2. Role-Based Guards
- `JwtAuthGuard`: Validates JWT token
- `RolesGuard`: Checks if user has required role(s)
- `@Roles()` decorator: Specifies required roles for endpoints

### 3. Resource Ownership Checks
- **Teachers**: Can only create/update classes for themselves
- **Students**: Can only view their own enrollments
- **Admins**: Full access to all resources

### 4. Data Validation
- Input validation using `class-validator` decorators
- Database constraints (unique emails, unique enrollments)
- TypeORM relationships ensure data integrity

## Example RBAC Flow

### Scenario 1: Teacher Creates a Class
1. Teacher logs in → receives JWT token
2. Teacher calls `POST /classes` with `teacherId` matching their own ID
3. System validates:
   - JWT token is valid ✓
   - User has TEACHER or ADMIN role ✓
   - If TEACHER, `teacherId` matches user ID ✓
4. Class is created ✓

### Scenario 2: Student Views Their Enrollments
1. Student logs in → receives JWT token
2. Student calls `GET /enrollments/my-enrollments`
3. System validates:
   - JWT token is valid ✓
   - User has STUDENT role ✓
4. Returns only enrollments for that student ✓

### Scenario 3: Teacher Enrolls Student
1. Teacher logs in → receives JWT token
2. Teacher calls `POST /enrollments` with studentId and classId
3. System validates:
   - JWT token is valid ✓
   - User has TEACHER or ADMIN role ✓
   - Student exists and has STUDENT role ✓
   - Class exists ✓
   - Enrollment doesn't already exist ✓
4. Enrollment is created ✓

## Access Control Matrix

| Endpoint | Public | Student | Teacher | Admin |
|----------|--------|---------|---------|-------|
| POST /auth/login | ✅ | ✅ | ✅ | ✅ |
| POST /auth/register-admin | ✅ | ❌ | ❌ | ❌ |
| POST /auth/register-teacher | ❌ | ❌ | ❌ | ✅ |
| POST /auth/register-student | ❌ | ❌ | ✅ | ✅ |
| GET /users | ❌ | ❌ | ❌ | ✅ |
| POST /users | ❌ | ❌ | ❌ | ✅ |
| GET /users/:id | ❌ | ✅ | ✅ | ✅ |
| PATCH /users/:id | ❌ | ❌ | ❌ | ✅ |
| DELETE /users/:id | ❌ | ❌ | ❌ | ✅ |
| GET /classes | ❌ | ✅ | ✅ | ✅ |
| GET /classes/:id | ❌ | ✅ | ✅ | ✅ |
| POST /classes | ❌ | ❌ | ✅* | ✅ |
| PATCH /classes/:id | ❌ | ❌ | ✅* | ✅ |
| DELETE /classes/:id | ❌ | ❌ | ❌ | ✅ |
| GET /classes/teacher/my-classes | ❌ | ❌ | ✅ | ❌ |
| POST /enrollments | ❌ | ❌ | ✅ | ✅ |
| GET /enrollments | ❌ | ❌ | ✅ | ✅ |
| GET /enrollments/student/:id | ❌ | ✅* | ✅ | ✅ |
| GET /enrollments/my-enrollments | ❌ | ✅ | ❌ | ❌ |
| GET /enrollments/class/:id | ❌ | ❌ | ✅ | ✅ |
| PATCH /enrollments/:id/grade | ❌ | ❌ | ✅ | ✅ |
| DELETE /enrollments/:id | ❌ | ❌ | ❌ | ✅ |

* = With ownership restrictions (can only access their own resources)

## Best Practices Implemented

1. **Principle of Least Privilege**: Users only have access to what they need
2. **Defense in Depth**: Multiple layers of security (JWT + Role checks + Ownership checks)
3. **Explicit Permissions**: Clear role requirements for each endpoint
4. **Resource Ownership**: Users can only modify their own resources (unless admin)
5. **Input Validation**: All inputs are validated before processing
6. **Error Handling**: Proper error messages without exposing sensitive information

## Security Notes

- JWT tokens expire after 1 day (configurable)
- Passwords are hashed using bcrypt (10 rounds)
- Database uses parameterized queries (via TypeORM) to prevent SQL injection
- CORS and rate limiting should be added in production
- Admin registration endpoint should be disabled after first admin is created in production

