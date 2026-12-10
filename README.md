# Kelvo Cars 🚗

A modern car-rental platform designed to help customers browse vehicles, submit rental requests, and allow the rental team to manage cars and reservations through an administration dashboard.

> **Project status:** 🟡 Planning & Design

---

## 📋 Table of Contents

* [Overview](#-overview)
* [Goals](#-goals)
* [Core Features](#-core-features)
* [Customer Experience](#-customer-experience)
* [Reservation System](#-reservation-system)
* [Admin Dashboard](#-admin-dashboard)
* [User Roles](#-user-roles)
* [Technology Stack](#-technology-stack)
* [Architecture](#-architecture)
* [Data Model](#-data-model)
* [Design System](#-design-system)
* [Internationalization](#-internationalization)
* [Project Structure](#-project-structure)
* [Development Roadmap](#-development-roadmap)
* [Open Questions](#-open-questions)
* [Project Principles](#-project-principles)

---

## 🎯 Overview

Kelvo Cars is a car-rental website focused on a simple customer experience and efficient reservation management.

Customers should be able to:

1. Choose a pickup location.
2. Choose pickup and return dates.
3. Browse the available fleet.
4. View unavailable cars and when they are expected to become available.
5. View detailed information about a car.
6. Submit a reservation without creating an account.
7. Wait for the rental team to review the request.

The rental team should be able to manage the fleet and reservations through a protected admin dashboard.

## Local development

Install dependencies from the repository root, then start both the NestJS API and Next.js frontend with:

```bash
pnpm install
pnpm dev
```

The frontend runs at `http://localhost:3000` and the API at `http://localhost:3001`. Make sure the app environment files and database are configured before starting the API.

Run both apps' production builds or TypeScript checks from the root with:

```bash
pnpm build
pnpm typecheck
```

---

## 🎯 Goals

### Primary goals

* Provide a professional car-rental website.
* Make browsing and requesting a car simple.
* Allow customers to reserve without creating an account.
* Give the rental team complete control over reservations.
* Prevent conflicting confirmed reservations.
* Support a reservation waiting queue.
* Make the system responsive and mobile-friendly.
* Support Arabic, French, and English.
* Build the system with an architecture that can grow with the business.

### Non-goals for the MVP

The first version will not include:

* Customer accounts.
* Customer loyalty programs.
* Complex payment processing.
* Advanced analytics.
* Complex pricing rules.
* A large multi-company marketplace.

These can be considered later if the business requires them.

---

## 🚗 Core Features

### Customer

* Homepage
* Pickup location selection
* Pickup date selection
* Return date selection
* Car listing
* Car details
* Availability calculation
* Unavailable car indicator
* Next availability date
* Reservation form
* Reservation confirmation
* WhatsApp/contact option

### Administration

* Secure authentication
* Dashboard
* Car management
* Reservation management
* Location management
* User management
* Role-based permissions
* Car image management

---

## 👤 Customer Experience

Customers do **not** need an account.

The main flow is:

```text
Homepage
    ↓
Choose pickup location
    ↓
Choose pickup date
    ↓
Choose return date
    ↓
Browse Cars
    ↓
View Car
    ↓
Submit Reservation
    ↓
Reservation Pending / Waiting
    ↓
Admin Review
    ↓
Confirmed / Rejected
```

### Reservation information

The customer provides:

| Field           | Required |
| --------------- | -------- |
| Full name       | ✅        |
| Phone number    | ✅        |
| Email           | ❌        |
| Pickup location | ✅        |
| Pickup date     | ✅        |
| Return date     | ✅        |

The customer's information will initially be stored directly on the reservation.

A separate customer entity is **not required for the MVP**.

---

## 📅 Reservation System

Reservations are manually reviewed by the rental team.

### Reservation statuses

```text
PENDING
WAITING
CONFIRMED
REJECTED
CANCELLED
```

### PENDING

The reservation is currently being considered by the rental team.

### WAITING

Another reservation for the same car and overlapping dates is ahead in the queue.

The customer is informed that another request is currently ahead of theirs.

### CONFIRMED

The rental team has accepted the reservation.

The car is considered unavailable for the confirmed rental period.

### REJECTED

The rental team has rejected the reservation.

### CANCELLED

The reservation has been cancelled.

---

## 🔄 Reservation Queue

Multiple customers may request the same car for overlapping dates.

Example:

```text
Customer A
Dacia Logan
Aug 15 → Aug 20
        ↓
     PENDING

Customer B
Dacia Logan
Aug 15 → Aug 20
        ↓
     WAITING
```

If Customer A is confirmed:

```text
Customer A → CONFIRMED
Customer B → WAITING
```

If Customer A is rejected:

```text
Customer A → REJECTED
        ↓
Customer B → PENDING
```

The next waiting reservation should automatically be promoted to `PENDING`.

### Important rule

The backend must verify availability again when a reservation is confirmed.

This prevents two administrators or simultaneous requests from creating overlapping confirmed reservations.

---

## 🚦 Car Availability

Cars remain visible even when they are unavailable.

Example:

```text
┌──────────────────────────────┐
│          CAR PHOTO           │
│                              │
│       🔴 UNAVAILABLE         │
├──────────────────────────────┤
│ Dacia Logan                  │
│ 2024 · Diesel · Manual       │
│                              │
│ 👤 5 seats    ❄ AC           │
│                              │
│ 300 MAD / day                │
│                              │
│ Available from Aug 21        │
│                              │
│        View car →            │
└──────────────────────────────┘
```

The availability is calculated according to the customer's selected dates.

Example:

```text
Aug 10 → Aug 12
Available ✅

Aug 15 → Aug 20
Unavailable 🔴

Aug 21 → ...
Available ✅
```

The system should calculate availability from reservations rather than relying on a simple permanent `available` boolean.

---

## 🛠️ Admin Dashboard

The administration dashboard will contain:

```text
Dashboard
Cars
Reservations
Locations
Users
Settings
Logout
```

### Dashboard

The dashboard should provide a quick overview of:

* Total cars
* Pending reservations
* Confirmed reservations
* Recent reservations

### Cars

Administrators can:

* Add a car
* Edit a car
* Delete a car
* Upload multiple images
* Set price per day
* Assign a pickup location
* Change operational status
* View reservations associated with a car

Car operational statuses may include:

```text
ACTIVE
MAINTENANCE
HIDDEN
```

### Reservations

Administrators can:

* View reservations
* Filter reservations
* Search reservations
* View customer information
* View rental dates
* Confirm reservations
* Reject reservations
* Manage waiting reservations

### Locations

Locations will eventually be managed through the dashboard.

The exact relationship between cars and locations is currently **undecided**.

---

## 🔐 User Roles

The system will use role-based access control.

### ADMIN

Full access to the system.

```text
ADMIN
├── Cars
├── Reservations
├── Locations
├── Users
├── Settings
└── System management
```

### STAFF

Day-to-day operational access.

```text
STAFF
├── View cars
├── Manage cars
├── View reservations
├── Confirm reservations
└── Reject reservations
```

The backend must enforce permissions.

Hiding an interface button in the frontend is not considered sufficient security.

---

## 🧰 Technology Stack

### Frontend

**Next.js + TypeScript**

Responsibilities:

* Customer website
* Admin dashboard
* Responsive UI
* Server/client rendering where appropriate
* REST API consumption

### Backend

**NestJS + TypeScript**

Responsibilities:

* Business logic
* REST API
* Authentication
* Authorization
* Reservation management
* Availability calculation
* Queue management
* Car management
* Location management

NestJS is preferred over using Next.js as the primary backend because the application contains meaningful business logic and multiple independent domains.

### Database

**PostgreSQL**

Chosen because the application contains strongly relational data and transactional reservation logic.

### ORM

**Prisma**

Used for:

* Database schema
* Type-safe queries
* Migrations
* Relations

### Authentication

**JWT + Refresh Tokens**

Authentication is required for administrators and staff.

Customers do not authenticate.

### API

**REST**

The frontend communicates with the NestJS backend through REST endpoints.

### Image Storage

**Cloudinary or another object-storage service**

Used for vehicle images.

The final provider will be selected before implementation.

### Deployment

Planned architecture:

```text
Next.js
   ↓
Vercel

NestJS
   ↓
Backend hosting provider

PostgreSQL
   ↓
Managed PostgreSQL provider

Images
   ↓
Cloudinary / Object Storage
```

The final backend hosting provider is currently undecided.

---

## 🏗️ Architecture

```text
                         CUSTOMER
                            │
                            ▼
                   ┌─────────────────┐
                   │     Next.js     │
                   │   TypeScript    │
                   │                 │
                   │ Customer UI     │
                   │ Admin Dashboard │
                   └────────┬────────┘
                            │
                         REST API
                            │
                            ▼
                   ┌─────────────────┐
                   │     NestJS      │
                   │   TypeScript    │
                   │                 │
                   │ Auth            │
                   │ Users           │
                   │ Cars            │
                   │ Reservations    │
                   │ Locations       │
                   │ Uploads         │
                   └────────┬────────┘
                            │
                          Prisma
                            │
                            ▼
                   ┌─────────────────┐
                   │   PostgreSQL    │
                   └─────────────────┘

                   ┌─────────────────┐
                   │   Cloudinary    │
                   │  Car Images     │
                   └─────────────────┘
```

---

## 🗄️ Data Model

Roles:

```text
  ADMIN
  STAFF
```

CarStatus:

```text
  ACTIVE
  MAINTENANCE
  HIDDEN
```

Transmission:

```text
  MANUAL
  AUTOMATIC
```

FuelType:

```text
  PETROL
  DIESEL
  HYBRID
  ELECTRIC
```

FuelType:

```text
  PENDING
  WAITING
  CONFIRMED
  REJECTED
  CANCELLED
  EXPIRED
```

Initial entities:

```text
User
Car
Reservation
Location
```

### User

```text
User
├── id
├── name
├── email
├── passwordHash
├── role
├── createdAt
└── updatedAt
```

### Car

Initial concept:

```text
Car
├── id
├── registrationNumber
├── brand
├── model
├── year
├── basePricePerDay
├── markupRate
├── transmission
├── currentMileage
├── fuelType
├── seats
├── airConditioning
├── status
├── locationId ?
├── images
├── reservations
├── createdAt
└── updatedAt  
```

The `locationId` relationship is currently undecided.

### Location
```text
├── id
├── name
├── address
├── phone
├── isActive
├── reservations
├── createdAt
└── updatedAt  
```

### Reservation

```text
Reservation
├── id
├── carId
├── customerName
├── customerPhone
├── customerEmail ?
├── pickupLocationId
├── pickupAt
├── returnAt
├── basePricePerDay
├── markupRate
├── customerPricePerDay
├── rentalDays
├── totalPrice
├── customerNotes
├── adminNotes
├── rejectionReason
├── cancellationReason
├── lastContactedAt
├── contactAttempts
├── status
├── updatedAt
├── confirmedAt
├── rejectedAt
├── cancelledAt
├── expiresAt
└── createdAt
```

The exact queue representation will be finalized during database design.

### Location

To be defined after confirmation from the business partner.

---

## 🎨 Design System

The visual direction is:

**Modern Automotive / Premium Minimal**

### Colors

| Purpose        | Color     |
| -------------- | --------- |
| Primary        | `#111827` |
| Background     | `#F8FAFC` |
| Cards          | `#FFFFFF` |
| Accent         | `#F59E0B` |
| Text           | `#111827` |
| Secondary text | `#64748B` |
| Success        | `#16A34A` |

Orange/amber should be used primarily for:

* Primary actions
* Browse Cars
* Reserve
* Price highlights
* Active states

The interface should remain predominantly light and neutral.

### Brand personality

```text
70% Professional
20% Premium
10% Energetic
```

The design should avoid feeling:

* Cheap
* Overly corporate
* Gaming-oriented
* Startup-like
* Excessively luxurious

### UI principles

* Large professional vehicle photography
* Spacious layouts
* Moderate border radius
* Simple line icons
* Minimal shadows
* Minimal gradients
* Subtle animations
* Mobile-first responsive design

The car itself should remain the visual focus.

---

## 🏠 Homepage Structure

The current homepage structure is:

```text
Hero
  ↓
Fleet / Our Cars
  ↓
How It Works
  ↓
Why Rent With Us?
  ↓
Locations
  ↓
Footer
```

### Hero

Primary message:

> Find the right car for your journey.

Search flow:

```text
Pickup location
Pickup date
Return date
[ Browse Cars → ]
```

The pickup location is intentionally the first field because it determines which cars should be displayed.

---

## 🌍 Internationalization

The website should support:

* 🇬🇧 English
* 🇫🇷 Français
* العربية

Arabic must use a proper RTL layout rather than simply translating text inside an LTR interface.

---

## 📁 Planned Project Structure

The exact repository structure will be finalized during implementation.

A likely monorepo structure:

```text
kelvo-cars/
│
├── apps/
│   ├── web/              # Next.js
│   └── api/              # NestJS
│
├── packages/
│   └── ...
│
├── README.md
├── package.json
└── ...
```

The exact monorepo tooling is still to be decided.

---

## 🗺️ Development Roadmap

### Phase 1 — Discovery & Requirements

* [x] Define core business concept
* [x] Define customer journey
* [x] Define car browsing experience
* [x] Define reservation workflow
* [x] Define waiting queue
* [x] Define admin roles
* [x] Define initial technology stack
* [X] Confirm location requirements with partner
* [x] Finalize database schema

### Phase 2 — Backend

* [X] NestJS setup
* [X] PostgreSQL setup
* [X] Prisma setup
* [X] Database migrations
* [X] Authentication
* [X] Authorization / RBAC
* [X] Cars API
* [X] Reservations API
* [X] Availability logic
* [X] Waiting queue logic
* [X] Locations API
* [X] Image upload

### Phase 3 — UX/UI Design

* [ ] Homepage
* [ ] Cars listing
* [ ] Car details
* [ ] Reservation form
* [ ] Reservation confirmation
* [ ] Admin dashboard
* [ ] Cars management
* [ ] Reservation management
* [ ] Location management
* [ ] Responsive design
* [ ] Arabic RTL design

### Phase 4 — Frontend

* [ ] Next.js setup
* [ ] Design system
* [ ] Homepage
* [ ] Cars listing  
* [ ] Car details
* [ ] Reservation flow
* [ ] Admin authentication
* [ ] Admin dashboard
* [ ] Admin management interfaces
* [ ] Internationalization

### Phase 5 — Testing

* [ ] Unit tests
* [ ] API tests
* [ ] Reservation conflict tests
* [ ] Queue tests
* [ ] Authentication tests
* [ ] Authorization tests
* [ ] Responsive testing
* [ ] Browser testing

### Phase 6 — Deployment

* [ ] Production database
* [ ] Backend deployment
* [ ] Frontend deployment
* [ ] Image storage
* [ ] Environment variables
* [ ] Domain configuration
* [ ] Production security review
* [ ] Final acceptance testing

---

## ❓ Open Questions

These decisions are intentionally left unresolved until we receive more information from the business partner.

### Locations

* Can a car belong to one location?
* Can a car be available at multiple locations?
* Can customers return a car to a different location?
* What information should a location contain?

### Business rules

* Minimum rental duration?
* Maximum rental duration?
* Cancellation policy?
* How long can a `PENDING` reservation remain pending?
* When should a `WAITING` reservation automatically expire?
* Can staff manually reorder the queue?
* Can staff override availability?

### Pricing

* Is pricing always per day?
* Are prices different between cars?
* Are prices different by season?
* Are there additional fees?
* Is there a security deposit?

### Customer communication

* WhatsApp confirmation?
* SMS?
* Email?
* Automatic notifications?
* Manual communication only?

These questions will be added to the specification as the partner provides the required business information.

---

## 📌 Project Principles

### 1. Business rules belong in the backend

The frontend should never be responsible for enforcing critical rules such as reservation conflicts or permissions.

### 2. Don't over-engineer the MVP

Build what the business actually needs.

### 3. Keep customer friction low

No customer account should be required to request a vehicle.

### 4. Show useful information

Unavailable cars should remain visible and provide their next availability date when possible.

### 5. Protect administrative operations

Authentication and authorization must be enforced server-side.

### 6. Design for future growth

The MVP should remain simple while avoiding architectural decisions that make future expansion unnecessarily difficult.

---

## 📈 Future Possibilities

Potential future features:

* Customer accounts
* Online payments
* Digital contracts
* Customer rental history
* SMS notifications
* Email notifications
* WhatsApp automation
* Online document upload
* Advanced pricing
* Seasonal pricing
* Discounts
* Coupons
* Fleet maintenance tracking
* Revenue analytics
* Multiple branches
* Multiple staff permission levels

These features are **not part of the initial MVP**.

---

## 📝 Decision Log

| Date       | Decision                                     |
| ---------- | -------------------------------------------- |
| 2026-08-08 | Customer accounts excluded from MVP          |
| 2026-08-08 | Customer information stored with reservation |
| 2026-08-08 | Phone required, email optional               |
| 2026-08-08 | Manual reservation confirmation              |
| 2026-08-08 | Waiting queue introduced                     |
| 2026-08-08 | Waiting reservations automatically promoted  |
| 2026-08-08 | Unavailable cars remain visible              |
| 2026-08-08 | Next availability should be displayed        |
| 2026-08-08 | ADMIN and STAFF roles                        |
| 2026-08-08 | Next.js selected for frontend                |
| 2026-08-08 | NestJS selected for backend                  |
| 2026-08-08 | PostgreSQL selected                          |
| 2026-08-08 | Prisma selected                              |
| 2026-08-08 | REST API selected                            |
| 2026-08-08 | Location relationship remains undecided      |

---

## 🚀 Current Status

**Current phase:** Discovery & Requirements

**Next technical milestone:**

> Finalize the PostgreSQL database schema and reservation model.

