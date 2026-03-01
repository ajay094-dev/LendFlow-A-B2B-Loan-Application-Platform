# LendFlow: A B2B Fintech Underwriting Platform with Resilient Autosave and Microservice Integration


**A modern, enterprise-grade web application for streamlining the B2B loan application process, from initial pre-qualification to final submission and admin review.**

This project is a full-stack, feature-complete platform built with a modern technology stack. It includes a customer-facing application, a secure admin portal, and a high-performance microservice for third-party integrations. The core focus is on providing a seamless user experience through features like real-time autosaving, instant eligibility checks, and a polished, responsive UI.

---

## Key Features

### 👤 User-Facing Application
- **Dynamic Landing Page:** A professional, animated landing page with a fixed background and scrollable content sections.
- **Prequalification Funnel:** A multi-step form for anonymous users to check their loan eligibility before creating an account.
- **Seamless Onboarding:** A smooth transition from a successful pre-qualification to account creation and automatic login.
- **Multi-Step Loan Application:** A comprehensive, 5-step application form for registered users with a persistent layout and navigation.
- **Resilient Autosave:** All progress in the main application is automatically saved to the database in real-time as the user types.
- **Dynamic User Dashboard:** A personalized dashboard that intelligently displays the user's current status (e.g., "Continue Draft," "Start New Application," or "View Submitted Applications").
- **Integrated Chatbot:** A Botpress chat assistant available on all authenticated pages to provide contextual help.
- **GA4 Analytics:** Comprehensive tracking of user behavior across the entire pre-qualification and application funnels.

### 🔐 Admin Portal
- **Secure Admin Access:** A separate, protected portal accessible only to staff members.
- **Application Dashboard:** A centralized view listing all loan applications with search and filtering capabilities.
- **Detailed Application View:** A comprehensive, read-only view of any submitted application, displaying all collected data in an organized accordion layout.
- **Admin Actions:** Functionality to update application statuses (e.g., "Approve," "Reject") and trigger third-party actions like a mock credit check.

### ⚙️ Technology & Architecture
- **Microservice Integration:** A secure gateway in the Django backend for communicating with a high-performance FastAPI microservice for specialized tasks (e.g., credit checks).
- **JWT Cookie Authentication:** Secure, `httpOnly` JWT cookies for managing user sessions, with automatic token refresh.
- **Relational Database:** A clean, normalized database schema using Django's models with `ForeignKey` and `OneToOneField` relationships to ensure data integrity.
- **Containerized Environment:** The entire application (Frontend, Backend, Microservice, Databases) is fully containerized with Docker and managed via a single `docker-compose.yml` file for consistent development and easy deployment.

---

## Tech Stack

- **Frontend:** React, React Hook Form, React Query, Tailwind CSS, Framer Motion, Axios, Yup, `react-imask`
- **Backend (Main):** Django, Django REST Framework, PostgreSQL, `djangorestframework-simplejwt`
- **Backend (Microservice):** FastAPI, Motor (async MongoDB), Redis
- **Infrastructure:** Docker, Docker Compose, Gunicorn, Nginx (for production)
- **Analytics & Support:** Google Analytics 4, Botpress

---

## 🚀 Getting Started

### Prerequisites
- Docker and Docker Compose installed on your local machine.

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd <your-repo-directory>
    ```

2.  **Configure Environment Variables:**
    - Copy the `.env.example` files in the `backend` and `microservice` directories to new `.env` files.
    - Fill in the required values (database credentials, secret keys, etc.).

3.  **Build and Run the Application:**
    - From the project's root directory, run:
    ```bash
    docker-compose up --build -d
    ```

### Accessing the Application

- **User Application:** [http://localhost:3000](http://localhost:3000)
- **Django Backend Admin:** [http://localhost:8000/admin/](http://localhost:8000/admin/)
- **Microservice Health Check:** [http://localhost:8001/ping](http://localhost:8001/ping)
- **Microservice API Docs:** [http://localhost:8001/docs](http://localhost:8001/docs)

### Creating an Admin User

To access the admin portal and the Django admin, you need to create a superuser.

```bash
docker-compose exec django python manage.py createsuperuser
