# 🐾 PetPal – Pet Adoption Management System

PetPal is a full-stack **web-based pet adoption management system** designed to simplify and digitize the animal adoption process. It bridges the gap between animal shelters/rescuers and prospective pet adopters.

---

## 🚀 Key Features

### 👤 For Adopters / Users
* **Browse Available Pets**: Filter by type (Dogs, Cats), breed, age, location, and status.
* **Pet Profile & Story**: View high-resolution photos, vet records (vaccination, spay/neuter status), size, personality traits, and rescue stories.
* **Digital Adoption Form**: Apply directly online with housing details, prior pet experience, and contact information.
* **Instant Confirmation**: Receive a unique Application ID (e.g. `APP-1001`) upon submission.

### 🛡️ For Administrators
* **Secure Dashboard**: Protected login gate (`admin` / `admin123`).
* **Real-time Statistics**: Overview of total rescued pets, available pets, adopted pets, and pending applications.
* **Application Review**: Inspect complete applicant questionnaires.
* **1-Click Approve / Reject**: Approving an application automatically updates the pet's status from `Available` to `Adopted`.
* **Pet Listings Management**: Add new pets, update status dynamically, or delete listings.

---

## 🏗️ System Architecture

PetPal follows a classic **3-Layer Architecture**:

1. **Presentation Layer (Frontend)**:
   * Built with semantic **HTML5, CSS3, and Vanilla JavaScript**.
   * Pages: `index.html`, `find.html`, `pet.html`, `adoption.html`, `admin.html`.
2. **Application Layer (Backend)**:
   * **Node.js** with **Express.js** REST API framework.
   * Handles business logic, validation, approval workflows, and status syncing.
3. **Data Layer (Storage)**:
   * File-backed JSON persistence (`data/pets.json`, `data/adoptions.json`) ready for database expansion (MongoDB / MySQL / PostgreSQL).

---

## 📁 Project Structure

```text
PETPAL/
│
├── data/
│   ├── pets.json            # Pets database file
│   └── adoptions.json       # Adoption applications database file
│
├── public/
│   ├── css/
│   │   └── style.css        # Responsive, modern styling
│   ├── images/
│   │   ├── logo.svg         # PetPal logo
│   │   └── pets/            # Pet illustrations & photos (Bruno, Luna, Bella, etc.)
│   │
│   ├── index.html           # Home Page
│   ├── find.html            # Browse & Filter Pets
│   ├── pet.html             # Individual Pet Details
│   ├── adoption.html        # Adoption Application Form
│   ├── admin.html           # Administrator Dashboard
│   └── script.js            # Frontend JavaScript & REST client
│
├── server.js                # Express API Backend Server
├── package.json             # Node.js dependencies
└── README.md                # Project documentation
```

---

## 🔌 REST API Endpoints

### 🐶 Pet APIs
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/pets` | List all pets (supports `?type=`, `?status=`, `?search=`, `?location=`) |
| `GET` | `/api/pets/:id` | Fetch single pet details |
| `POST` | `/api/pets` | Add a new pet listing |
| `PUT` | `/api/pets/:id` | Update pet details or availability status |
| `DELETE` | `/api/pets/:id` | Remove a pet from the system |

### 📋 Adoption APIs
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/adoptions` | Retrieve all adoption applications (supports `?status=`) |
| `GET` | `/api/adoptions/:id` | Get specific application details |
| `POST` | `/api/adoptions` | Submit a new adoption application |
| `PUT` | `/api/adoptions/:id/approve` | Approve application & set pet status to `Adopted` |
| `PUT` | `/api/adoptions/:id/reject` | Mark application as `Rejected` |

### 📊 System APIs
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/stats` | Summary statistics for dashboard |
| `POST` | `/api/admin/login` | Admin credential verification |

---

## ⚡ How to Run the Project

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Server**:
   ```bash
   npm start
   ```

3. **Open in Browser**:
   * User Home: [http://localhost:3000](http://localhost:3000)
   * Find Pets: [http://localhost:3000/find.html](http://localhost:3000/find.html)
   * Adoption Form: [http://localhost:3000/adoption.html](http://localhost:3000/adoption.html)
   * Admin Dashboard: [http://localhost:3000/admin.html](http://localhost:3000/admin.html)
     * Username: `admin`
     * Password: `admin123`

---

## 🎓 Important Viva Points to Remember

1. **Project Description**: "PetPal is a web-based pet adoption management system built using Node.js, Express, and modern JavaScript to digitize and organize animal adoption workflows."
2. **Three Layers**: Presentation Layer (HTML/CSS/JS) $\rightarrow$ Application Layer (Express REST APIs) $\rightarrow$ Data Layer (JSON persistence / Database).
3. **Automatic Status Synchronization**: When an admin approves an application (`PUT /api/adoptions/:id/approve`), the backend automatically marks the corresponding pet's status as `Adopted`.
4. **Planned Future Enhancements**:
   * Permanent SQL/NoSQL Database integration.
   * JWT-based token authentication for administrators.
   * Automated email notifications to adopters upon status update.
