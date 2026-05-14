# IAM Service Comprehensive Review

## 📋 Service Overview

**Service Name:** IAM-SERVICE (Identity Access And Management)  
**Port:** 8484  
**Java Version:** 17  
**Spring Boot Version:** 4.0.5  
**Database:** MySQL (Identity Database)  

---

## 🏗️ Architecture & Structure

### 1. **Core Entities**
- **User** - Main user entity with roles and statuses
  - Fields: userId, name, email, phone, role, status, password
  - Roles: Applicant, LoanOfficer, Underwriter, Collections, Manager, Admin, Auditor
  - Status: Active, Inactive, Suspended

- **AuditLog** - Tracks all user actions
  - Fields: auditId, userId (FK), action, resource, timestamp, details
  - Relationship: Many-to-One with User

- **Role** - Enum with 7 roles

### 2. **Controllers** (REST Endpoints)

#### **AuthController** (`/loanAssistLite/auth`)
- `POST /signup` - User registration
  - Validates strong password (8+ chars, uppercase, lowercase, number, special char)
  - Encodes password with BCrypt
  - Generates JWT token on success
  - Auditable action: `USER_SIGNUP`

- `POST /login` - User authentication
  - Email normalization (trim & lowercase)
  - Password validation (BCrypt)
  - Returns JWT token with email and role
  - Auditable action: `USER_LOGIN`

#### **UserController** (`/loanAssistLite/users`)
- `POST /add` - Create user (auditable)
- `GET /all` - Fetch all users
- `GET /{userId}` - Fetch user by ID
- `GET /status/{status}` - Find users by status
- `PUT /update/{userId}` - Update user (auditable)
- `DELETE /delete/{userId}` - Delete user (auditable)

#### **AuditLogController** (`/loanAssistLite/AuditLog`)
- `POST /new` - Create audit log
  - **IMPORTANT:** Extracts email from JWT token's authentication
  - Looks up user by email in database to get userId
  - Sets correct userId in audit log (NOT from request body)
  
- `GET /all` - Fetch all audit logs
- `GET /AuditLogId/{id}` - Fetch audit log by ID
- `GET /userId/{userId}` - Fetch logs by user ID
- `GET /action/{action}` - Fetch logs by action type

### 3. **Services & Implementations**

#### **UserService Interface**
- `insertNewUser(UserDTO)` - Create user
- `fetchAllUsers()` - Get all users
- `fetchByUserId(Long)` - Get user by ID
- `deleteByUserId(Long)` - Delete user
- `updateUser(Long, UserDTO)` - Update user
- `findByStatus(String)` - Find users by status

#### **AuditLogService Interface**
- `createNewLog(AuditLogDTO)` - Create audit log
- `fetchByLogId(Long)` - Get audit log by ID
- `fetchAllLogs()` - Get all audit logs
- `fetchByUserId(Long)` - Get logs by user
- `fetchByAction(String)` - Get logs by action

#### **AuthService**
- Used for login/signup operations
- JWT token generation with email and role

### 4. **DTOs**
- **UserDTO** - User data transfer (password is WRITE_ONLY)
- **AuditLogDTO** - Audit log data transfer
- **AuditLogResponseDTO** - Audit log response with User details
- **LoginDTO** - Login credentials

### 5. **Security Configuration**

**SecurityConfiguration**
- ✅ CSRF disabled
- ✅ BCryptPasswordEncoder for password hashing
- ✅ All `/loanAssistLite/auth/**` endpoints are PUBLIC
- ✅ All `/loanAssistLite/users/**` endpoints are PUBLIC (Gateway handles auth)
- ✅ All `/loanAssistLite/AuditLog/**` endpoints are PUBLIC (Gateway handles auth)
- ✅ Other endpoints permit all (for development)

**JwtUtil**
- Generates tokens with:
  - Subject: email
  - Claims: roles (List)
  - Expiration: 10 hours
  - Algorithm: HS256

### 6. **Audit Framework**

**AuditAspect** (Aspect-Oriented Programming)
- Intercepts methods marked with `@AuditableAction`
- Automatically logs actions to AuditLog table
- Resolves userId from:
  1. X-User-Id header (for API Gateway)
  2. getUploadedBy() method parameter
  3. getVerifiedBy() method parameter
  4. Default userId (1) as fallback

**AuditPublisher**
- Publishes audit events to AuditLog table

**Auditable Methods** (via `@AuditableAction`):
- USER_SIGNUP (on signup)
- USER_LOGIN (on login)
- USER_CREATED (on create user)
- USER_UPDATED (on update user)
- USER_DELETED (on delete user)

### 7. **Repositories**

**UserRepository**
- `findByRole(Role)` - Get users by role
- `findByStatus(String)` - Get users by status
- `findByEmail(String)` - Get user by email
- `findAllByEmailIgnoreCase(String)` - Get all users by email (case-insensitive, ordered DESC)

**AuditLogRepository**
- `findByUser_UserId(Long)` - Get logs by user ID
- `findByAction(String)` - Get logs by action

### 8. **Exceptions**
- `ValidationException` - Invalid input
- `UserNotFoundException` - User not found
- `UserAlreadyExistsException` - Duplicate user
- `InvalidCredentialsException` - Wrong login credentials
- `AuditLogNotFoundException` - Audit log not found
- `GlobalHandlerException` - General errors

---

## 🔍 Key Findings & Issues

### ✅ **What's Working Well**

1. **Secure Password Storage**
   - BCrypt hashing with proper salting
   - Strong password validation (8+ chars, mixed case, numbers, special chars)

2. **JWT Token Implementation**
   - Proper token generation with email and role claims
   - 10-hour expiration
   - HS256 algorithm

3. **Audit Logging**
   - Comprehensive audit trail for all user actions
   - Captures action, resource, timestamp, details
   - Aspect-oriented approach for clean separation

4. **User-Audit Relationship**
   - Proper foreign key constraint (User -> AuditLog)
   - User details are populated in audit responses via DTO mapping

5. **Email Normalization**
   - Emails stored lowercase for consistency
   - Case-insensitive lookup in database

### ⚠️ **Issues & Concerns**

#### **1. Security Configuration is TOO PERMISSIVE**
```yaml
ISSUE: All IAM endpoints are set to permitAll()
REASON: Authorization supposed to be handled at API Gateway
RISK: If service is accessed directly (not via gateway), anyone can access sensitive endpoints
```
**Recommendation:** Implement JWT filter in SecurityConfiguration to validate tokens locally

#### **2. Missing JWT Filter**
```yaml
ISSUE: No JWT validation filter in SecurityConfiguration
REASON: Service allows all requests without validating JWT tokens
RISK: High - tokens are generated but never validated on subsequent requests
```
**Recommendation:** Add JwtAuthenticationFilter to validate JWT tokens

#### **3. Aspect-Based Audit Falls Back to Default userId**
```java
// AuditAspect.java line ~65
return defaultUserId;  // Falls back to userId 1 (Admin)
```
**Issue:** If userId cannot be resolved, it defaults to 1  
**Recommendation:** Use the improved AuditLogController approach that looks up user by email

#### **4. User Email Should Be Unique with Constraint**
```java
ISSUE: Email field has no UNIQUE constraint in database
RISK: Duplicate emails can exist, causing confusion in login
```
**Recommendation:** Add `@Column(unique=true)` to email field in User entity

#### **5. Password Field Exposure Risk**
```yaml
ISSUE: User entity stores raw password field (even though DTO marks it WRITE_ONLY)
RECOMMENDATION: Use @JsonIgnore on password field in entity to ensure it's never serialized
```

#### **6. No Rate Limiting on Authentication Endpoints**
```yaml
ISSUE: No protection against brute force attacks on /login endpoint
RECOMMENDATION: Implement rate limiting (e.g., using Spring Cloud Config or custom filter)
```

#### **7. Exception Handling is Minimal**
```java
GlobalExceptionHandler only handles RuntimeException
```
**Recommendation:** Add handlers for specific exceptions (ValidationException, UserAlreadyExistsException, etc.)

#### **8. Test Coverage**
```yaml
ISSUE: Only basic test structure, no comprehensive unit/integration tests for:
- JWT validation
- Audit logging accuracy
- User-Role permissions
```

---

## 📊 Database Schema

```sql
-- User Table
CREATE TABLE User (
  user_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255),
  role ENUM('Applicant', 'LoanOfficer', 'Underwriter', 'Collections', 'Manager', 'Admin', 'Auditor'),
  email VARCHAR(255),
  phone VARCHAR(20),
  status VARCHAR(50),  -- 'Active', 'Inactive', 'Suspended'
  password VARCHAR(255)
);

-- AuditLog Table
CREATE TABLE AuditLog (
  audit_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT,
  action VARCHAR(255),
  resource VARCHAR(255),
  timestamp DATETIME,
  details VARCHAR(1000),
  FOREIGN KEY (user_id) REFERENCES User(user_id)
);
```

---

## 🔐 Authentication Flow

### Signup Flow
```
Client sends (name, email, password, role)
    ↓
AuthController validates password (strong regex)
    ↓
Check email duplicate → UserRepository.findAllByEmailIgnoreCase()
    ↓
Encode password → BCryptPasswordEncoder
    ↓
Save User → database
    ↓
Generate JWT → JwtUtil.generateToken(email, role)
    ↓
Publish audit event → AuditAspect triggers USER_SIGNUP
    ↓
Return token to client
```

### Login Flow
```
Client sends (email, password)
    ↓
AuthController normalizes email (lowercase, trim)
    ↓
Fetch user → UserRepository.findAllByEmailIgnoreCase()
    ↓
Validate password → BCryptPasswordEncoder.matches()
    ↓
Generate JWT → JwtUtil.generateToken(email, role)
    ↓
Publish audit event → AuditAspect triggers USER_LOGIN
    ↓
Return token to client
```

### Audit Log Creation Flow (FIXED)
```
Client sends AuditLogDTO with (action, resource, details)
    ↓
AuditLogController extracts email from JWT → authentication.getName()
    ↓
Lookup user by email → UserRepository.findAllByEmailIgnoreCase(email)
    ↓
Extract userId from user record
    ↓
Set userId in DTO (overrides client-sent value)
    ↓
Save audit log with correct userId
    ↓
Return AuditLogResponseDTO with user details
```

---

## 🚀 Integration with API Gateway

The service integrates with API Gateway Module (Port 9091) which:
- Validates JWT tokens
- Handles authorization (role-based access)
- Routes requests to IAM service
- Sets X-User-Id header in requests

---

## 📝 Recommended Improvements

### Priority 1 (Critical)
- [ ] Add JWT validation filter to SecurityConfiguration
- [ ] Add UNIQUE constraint to email field
- [ ] Enhance exception handling in GlobalExceptionHandler
- [ ] Add rate limiting to /login endpoint

### Priority 2 (Important)
- [ ] Add comprehensive unit tests
- [ ] Add integration tests for audit logging
- [ ] Implement request validation using @Validated
- [ ] Add logging (SLF4J) for debugging
- [ ] Add API documentation (Swagger/Springdoc)

### Priority 3 (Enhancement)
- [ ] Add user activation flow (email verification)
- [ ] Add password reset functionality
- [ ] Add role-based API access within service
- [ ] Add audit retention policies
- [ ] Add caching for frequently accessed users

---

## 📦 Dependencies Summary

- **Spring Boot Starters:** Web MVC, Data JPA, Security, Validation
- **Cloud:** Spring Cloud Netflix Eureka Client
- **Database:** MySQL Connector, H2 (test)
- **Security:** JWT (JJWT)
- **Utilities:** Lombok
- **Testing:** Spring Test, JPA Test

---

## 🎯 Current Status

✅ **Functional:** User registration, authentication, user management, audit logging  
⚠️ **Needs Attention:** JWT validation, security configuration, exception handling  
❌ **Missing:** Rate limiting, comprehensive tests, email verification  

---

## 📞 Key Endpoints Summary

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| POST | /loanAssistLite/auth/signup | Register user | Public |
| POST | /loanAssistLite/auth/login | Login user | Public |
| POST | /loanAssistLite/users/add | Create user | Gateway |
| GET | /loanAssistLite/users/all | Get all users | Gateway |
| GET | /loanAssistLite/users/{id} | Get user by ID | Gateway |
| PUT | /loanAssistLite/users/update/{id} | Update user | Gateway |
| DELETE | /loanAssistLite/users/delete/{id} | Delete user | Gateway |
| POST | /loanAssistLite/AuditLog/new | Create audit log | Gateway |
| GET | /loanAssistLite/AuditLog/all | Get all audit logs | Gateway |
| GET | /loanAssistLite/AuditLog/AuditLogId/{id} | Get audit log by ID | Gateway |
| GET | /loanAssistLite/AuditLog/userId/{userId} | Get logs by user ID | Gateway |
| GET | /loanAssistLite/AuditLog/action/{action} | Get logs by action | Gateway |
