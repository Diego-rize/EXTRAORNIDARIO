# Aventura Plus Backend

Backend API for the Tour Reservation Management System.

## Setup Instructions


## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Tours
- `GET /api/tours` - Get all tours
- `GET /api/tours/:id` - Get tour by ID
- `POST /api/tours` - Create new tour
- `PUT /api/tours/:id` - Update tour
- `DELETE /api/tours/:id` - Delete tour
- `POST /api/tours/:id/available-dates` - Add available date to tour

### Reservations
- `GET /api/reservations` - Get all reservations
- `GET /api/reservations/:id` - Get reservation by ID
- `POST /api/reservations` - Create new reservation
- `PUT /api/reservations/:id` - Update reservation
- `PATCH /api/reservations/:id/cancel` - Cancel reservation
- `DELETE /api/reservations/:id` - Delete reservation

## Database Models

### User
- email (unique)
- password (hashed)
- name
- role (admin/user)

### Customer
- firstName, lastName
- email (unique)
- phone
- address (street, city, state, zipCode, country)
- dateOfBirth
- emergencyContact
- preferences
- isActive

### Tour
- name, description
- duration, price, currency
- maxCapacity
- availableDates
- location (city, country, coordinates)
- category, difficulty
- included, notIncluded, requirements
- images
- isActive
- rating

### Reservation
- customer (ref)
- tour (ref)
- tourDate
- numberOfPeople
- status (pending/confirmed/cancelled/completed)
- totalPrice, currency
- paymentStatus, paymentMethod
- participants
- notes
- cancellationReason
- cancelledAt, cancelledBy
