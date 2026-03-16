Your current infrastructure is actually **very well suited** for Waasha. The **dynamic collection architecture (`collection_data` + JSON `data`)** gives you flexibility similar to **Firestore / Strapi / Payload CMS**, which is excellent for a marketplace that will evolve quickly.

Below is a **clear Waasha v1 specification tailored exactly to your database structure**.

---

# Waasha Architecture (Using Your Dynamic Collections)

You will **not create new SQL tables**.

Instead you will define **collections using `collection_id`**.

Example:

```
collection_id = services
collection_id = bookings
collection_id = availability
collection_id = categories
collection_id = reviews
```

Each record lives in `collection_data`.

Example row:

| column        | value        |
| ------------- | ------------ |
| id            | 120          |
| collection_id | services     |
| owner_user_id | 45           |
| data          | JSON payload |

---

# Core Collections for Waasha

## 1️⃣ Categories

Used to organize services.

Collection:

```
collection_id = categories
```

Use your existing **parent_id** to support subcategories.

### Example

```
Beauty
 └ Hair
 └ Nails
 └ Makeup
Home Services
 └ Plumbing
 └ Electrical
 └ Cleaning
```

### JSON Structure

```
{
  "name": "Hair",
  "slug": "hair",
  "icon": "scissors",
  "description": "Hair related services"
}
```

### Important Fields

| Column        | Value                         |
| ------------- | ----------------------------- |
| collection_id | categories                    |
| parent_id     | category id (for subcategory) |
| owner_user_id | admin user                    |

---

# 2️⃣ Services

Created by **providers**.

Collection:

```
collection_id = services
```

### JSON Structure

```
{
  "title": "Men Haircut",
  "description": "Professional haircut at your home",
  "price": 120,
  "pricing_model": "fixed",
  "duration_minutes": 30,
  "image_url": "/uploads/services/haircut.jpg",
  "category_id": 45,
  "service_radius_km": 10,
  "tags": ["haircut","barber","fade"]
}
```

### Important Columns

| column        | value            |
| ------------- | ---------------- |
| owner_user_id | provider user id |
| collection_id | services         |

This lets you fetch services by provider.

---

# 3️⃣ Provider Availability (Required)

You said this is **needed immediately**.

Collection:

```
collection_id = provider_availability
```

### JSON Structure

```
{
  "day_of_week": "monday",
  "start_time": "08:00",
  "end_time": "17:00",
  "slot_duration": 30
}
```

### Columns

| column        | value                 |
| ------------- | --------------------- |
| owner_user_id | provider              |
| collection_id | provider_availability |

---

# 4️⃣ Bookings

Created when a **customer books a service**.

Collection:

```
collection_id = bookings
```

### JSON

```
{
  "service_id": 321,
  "provider_id": 45,
  "customer_id": 80,
  "booking_date": "2026-03-20",
  "booking_time": "14:00",
  "duration_minutes": 30,
  "total_price": 120,
  "status": "pending",
  "customer_notes": "Please bring hair trimmer"
}
```

### Status Options

```
pending
accepted
in_progress
completed
cancelled
```

---

# 5️⃣ Reviews

Collection:

```
collection_id = reviews
```

### JSON

```
{
  "booking_id": 555,
  "provider_id": 45,
  "customer_id": 80,
  "rating": 5,
  "comment": "Excellent service"
}
```

---

# 6️⃣ Provider Service Area (Travel Radius)

Since providers **travel to customers**, we must store this.

You could put this **inside user metadata** OR create a collection.

Recommended:

```
collection_id = provider_settings
```

### JSON

```
{
  "service_radius_km": 15,
  "travel_mode": "provider_travels",
  "base_callout_fee": 50
}
```

---

# Search Logic (Core of the App)

Customers search by service category.

Algorithm:

### Step 1

Find services in category

```
collection_id = services
```

---

### Step 2

Join with provider user

Use

```
owner_user_id = User.id
```

---

### Step 3

Filter by distance

User table already has:

```
latitude
longitude
```

Distance formula:

```
HAVERSINE(customer_lat, customer_lng, provider_lat, provider_lng)
```

Filter:

```
distance < service_radius_km
```

---

# Example Marketplace Flow

## Provider

Register → user table

Add services → services collection

Set schedule → provider_availability

---

## Customer

Register → user table

Search service

System returns **nearest providers**

Customer books

Record saved in **bookings**

---

# Minimal Collections Required

Your system needs **only these**:

```
categories
services
provider_availability
bookings
reviews
provider_settings
```

All stored in:

```
collection_data
```

---

# One Powerful Feature Your System Already Supports

Your `collection_link` table can power **relationships**.

Example:

Service → Category

```
source_collection = services
target_collection = categories
relation_type = belongs_to
```

You can also do:

Service → Images

Service → Tags

Service → Promotions

Very scalable.

---

# Recommended CollectionNames Enum (Angular)

You should define something like:

```ts
export enum CollectionNames {
  Services = "services",
  Categories = "categories",
  Bookings = "bookings",
  ProviderAvailability = "provider_availability",
  Reviews = "reviews",
  ProviderSettings = "provider_settings"
}
```

---

# Two Critical Questions (Important)

### 1️⃣ Do you want **instant bookings** or **provider approval**?

Example:

```
Uber model → auto accept
```

or

```
Fiverr model → provider must accept
```

---

### 2️⃣ Should customers choose **time slots** or just **request time**?

Example:

```
Request 14:00
```

or

```
Available slots generated from availability
```

Slots require **more logic but much better UX**.

---

# One Strong Recommendation

Since you already built a **dynamic collection engine**, Waasha can become something bigger:

Not just services.

Eventually:

```
Uber
Fiverr
TaskRabbit
```

in one platform.

Your architecture **already supports that**.

---
