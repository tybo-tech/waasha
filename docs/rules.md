Your thinking is solid. What you're describing is essentially a **3-sided marketplace architecture**:

* **Customer** → searches and books services
* **Service Provider** → lists services
* **Super Admin** → governs the marketplace

Since you already have a **dynamic collection database**, the smartest move is to keep the **schema minimal but extensible**.

Below is a **clean v1 architecture spec** that fits exactly with what you described.

---

# Waasha v1 – Collection Specification

## 1. Users (Existing Table)

This table represents **both customers and service providers**.

### Core Fields

| Field         | Type     | Description                     |
| ------------- | -------- | ------------------------------- |
| id            | uuid     | primary key                     |
| email         | string   | login                           |
| password_hash | string   | auth                            |
| role          | enum     | `customer`, `provider`, `admin` |
| display_name  | string   | person or business name         |
| company_name  | string   | optional                        |
| profile_image | string   | logo or avatar                  |
| phone         | string   | contact                         |
| address       | string   | service location                |
| latitude      | number   | geo search                      |
| longitude     | number   | geo search                      |
| created_at    | datetime | audit                           |

### Why coordinates matter

Your search will work like:

```
SELECT providers
ORDER BY distance(customer, provider)
LIMIT 20
```

This is how **Uber-style proximity search** works.

---

# 2. Categories Collection

Created and managed by **super admin**.

### Example

```
Beauty
  - Hair
  - Nails
  - Makeup

Home Services
  - Plumbing
  - Electrical
  - Cleaning
```

### Fields

| Field      | Type            |
| ---------- | --------------- |
| id         | uuid            |
| name       | string          |
| slug       | string          |
| icon       | string          |
| parent_id  | uuid (nullable) |
| created_at | datetime        |

If `parent_id = null` → main category
If `parent_id != null` → subcategory

---

# 3. Services Collection

Created by **service providers**.

Each service is an **offering listed by the provider**.

### Fields

| Field            | Type     | Description                      |
| ---------------- | -------- | -------------------------------- |
| id               | uuid     | primary key                      |
| provider_id      | uuid     | FK → users                       |
| category_id      | uuid     | FK → categories                  |
| title            | string   | service name                     |
| description      | text     | explanation                      |
| price            | decimal  | service price                    |
| pricing_model    | enum     | `fixed`, `hourly`, `starting_at` |
| image_url        | string   | service image                    |
| duration_minutes | number   | estimated time                   |
| is_active        | boolean  | hide/show                        |
| created_at       | datetime |                                  |

---

### Example Record

```
Title: Men's Haircut
Price: 120
Pricing Model: fixed
Duration: 30 minutes
Category: Hair
Provider: Barber Shop Sandton
```

---

# 4. Bookings Collection

This records **when a customer selects a provider service**.

### Fields

| Field        | Type     |
| ------------ | -------- |
| id           | uuid     |
| customer_id  | uuid     |
| provider_id  | uuid     |
| service_id   | uuid     |
| booking_date | datetime |
| status       | enum     |
| total_price  | decimal  |
| notes        | text     |
| created_at   | datetime |

### Status

```
pending
accepted
in_progress
completed
cancelled
```

---

# 5. Reviews Collection (Highly Recommended)

This becomes **critical for marketplace trust**.

### Fields

| Field       | Type         |
| ----------- | ------------ |
| id          | uuid         |
| booking_id  | uuid         |
| customer_id | uuid         |
| provider_id | uuid         |
| rating      | number (1-5) |
| comment     | text         |
| created_at  | datetime     |

---

# Marketplace Flow

## Provider

1. Register
2. Complete profile
3. Add services

Example:

```
Provider: Elite Barber
Services:
- Men's haircut
- Beard trim
- Hair coloring
```

---

## Customer

1. Register
2. Enter address
3. Search service

Example:

```
Search: Haircut
```

System:

```
Find providers near location
Filter by category
Sort by distance
```

Then customer:

```
Select service
Pick time
Create booking
```

---

# Super Admin Capabilities

Admin dashboard should allow:

### User management

* view users
* deactivate users
* verify providers

### Category management

* create categories
* edit categories
* delete categories

### Marketplace oversight

* view bookings
* view services
* view reviews

---

# Recommended Future Collections

You don't need these immediately but they will come.

### Provider Availability

```
provider_availability
```

Fields

```
provider_id
day_of_week
start_time
end_time
```

---

### Service Areas

Some providers travel.

```
service_radius_km
```

---

### Payments

```
payments
transactions
```

---

# Geo Search (Important)

Your search query will look like:

```
services
JOIN users provider
WHERE distance(provider.location, customer.location) < 10km
ORDER BY distance
```

So the **users table location is perfect**.

---

# Minimum Collections for v1

You only need **5 collections**:

```
users (existing)
categories
services
bookings
reviews
```

That's enough to launch.

---

# One Big Recommendation

Your platform will grow **10x faster** if services have **tags**.

Example:

```
Haircut
Barber
Fade
Hair styling
```

Because search becomes much smarter.

Possible collection:

```
service_tags
```

---

# Questions for You

These decisions will affect the architecture.

### 1️⃣ Do providers travel to customers?

Example:

```
home cleaning
mobile barber
```

or only **customer goes to provider location**?

---

### 2️⃣ Do you want **instant booking** or **provider approval**?

Two models exist:

**Uber model**

```
auto accept
```

**Fiverr model**

```
provider approves booking
```

---

### 3️⃣ Will providers have **multiple staff members**?

Example:

```
Salon with 5 stylists
```

This changes booking logic.

---

If you'd like, I can also help you design the **most important part of Waasha**:

**The proximity search algorithm that makes the platform feel like Uber.**

Most startups get that part **wrong**, and it makes the product feel slow.
