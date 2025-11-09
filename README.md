# Online Learning Management System

A simple full‑stack app to manage courses with React (frontend) and Spring Boot (backend).

## Tech Stack
- Frontend: React 18, React Router, Axios, Bootstrap 5
- Backend: Spring Boot 3, Spring Security, Spring Data JPA, JWT
- Database: MySQL 8
- Build: Maven, npm

## Prerequisites
- Java 17+
- Node.js 16+
- MySQL 8+
- Maven 3.6+

## 1) Backend Setup
1. Create database:
```sql
CREATE DATABASE learning_management_system;
```
2. Configure database in backend: `backend/src/main/resources/application.properties`
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/learning_management_system
spring.datasource.username=your_username
spring.datasource.password=your_password
# Optional verbose logs during debug
# logging.level.com.lms=DEBUG
```
3. Run backend:
```bash
cd backend
mvn clean spring-boot:run
# or
mvn clean package -DskipTests
java -jar target/learning-management-system-0.0.1-SNAPSHOT.jar
```
Backend starts at http://localhost:8080

Quick check:
```bash
curl http://localhost:8080/api/health
curl http://localhost:8080/api/courses
```

## 2) Frontend Setup
1. Install and run:
```bash
cd frontend
npm install
npm start
```
Frontend starts at http://localhost:3000

Note:
- If backend runs on a different host/port, update `frontend/src/services/api.js` baseURL.

## Common Endpoints (GET)
- /api/health – backend health
- /api/courses – list courses
- /api/courses/{id} – course details
- /api/courses/{id}/reviews – course reviews

Auth (POST):
- /api/auth/signup – register
- /api/auth/login – login (returns JWT)

## Rebuild Backend After Code Changes
```bash
cd backend
mvn clean package -DskipTests
java -jar target/learning-management-system-0.0.1-SNAPSHOT.jar
# or use: mvn spring-boot:run
```

## Quick Troubleshooting
- Port in use: change server.port in properties or free the port.
- DB errors: check credentials and that the DB exists.
- 401/403: log in again (new JWT) or verify security rules.
- CORS: frontend should call http://localhost:8080/api; ensure CorsConfig allows http://localhost:3000.

## Project Structure (short)
```
LLT/
 ├─ backend/    # Spring Boot
 └─ frontend/   # React
```

License: MIT
