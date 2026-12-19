# PharmaCare — Pharmacy Management System

Full-stack enterprise pharmacy management application built with **React (Vite + Tailwind CSS)** and **Spring Boot 3 (Java + Spring Security JWT)**.

## Key Features
- **Role-Based Access Control (RBAC):** `ADMIN`, `PHARMACIST`, and `CASHIER` roles enforced via Spring Security (`@PreAuthorize`) and React `ProtectedRoute`.
- **Inventory Management:** CRUD operations, search, low-stock alerts, and expiring-soon filtering.
- **Prescription Tracking:** Pending queue with `@Transactional` stock deduction upon dispensing.
- **Billing & Invoices:** Server-side subtotal/tax (5% GST) calculation and printable receipt view.
- **Centralized Error Handling:** `@RestControllerAdvice` (`GlobalExceptionHandler`) paired with Axios interceptors.

## Tech Stack
- **Backend:** Java, Spring Boot 3, Spring Security (JWT), Spring Data JPA, H2 (PostgreSQL-ready), Lombok
- **Frontend:** React, Vite, Tailwind CSS, Axios, React Router, Lucide Icons

## Demo Credentials
| Role | Username | Password |
| :--- | :--- | :--- |
| ADMIN | `admin` | `admin123` |
| PHARMACIST | `pharmacist` | `pharm123` |
| CASHIER | `cashier` | `cashier123` |

## Running Locally
**Backend:**
```bash
cd backend
./mvnw spring-boot:run