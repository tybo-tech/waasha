# Address & Delivery Location System

**Status:** Production-ready MVP  
**Last updated:** 2025-03-05

---

## Overview

The system captures a fully geocoded customer address via an Angular address autocomplete component (powered by the Photon / OpenStreetMap API), stores structured fields + GPS coordinates on the user record, and pre-computes the delivery distance from the business at save-time so no runtime calculation is needed at checkout.

---

## Data Shape

### User record (confirmed live DB record)

```json
{
  "address":                  "The Vines, Somerset West, Western Cape, South Africa",
  "complex_name":             "The Vines",
  "unit_number":              "",
  "suburb":                   "Somerset West",
  "city":                     "Somerset West",
  "province":                 "Western Cape",
  "postal_code":              "7136",
  "country":                  "South Africa",
  "latitude":                 "-34.0955108",
  "longitude":                "18.8593615",
  "distance_from_company_km": 2.31
}
```

> **Note:** `latitude` and `longitude` are stored as `TEXT` in the current DB schema. They should ideally be `DECIMAL(10,7)` for indexing and numeric efficiency. The frontend always parses them with `parseFloat()` before any calculation.

### Company settings (delivery zone)

```json
{
  "deliveryAddress":   "Derrick Drive, Somerset West, Western Cape, South Africa",
  "deliveryLat":       -34.1024156,
  "deliveryLon":        18.8568452,
  "deliveryRadiusKm":  25
}
```

Stored in the `contact_details` collection in the DB and managed from the admin Settings page.

---

## File Map

| File | Role |
|---|---|
| `src/models/address.model.ts` | `AddressResult` interface + Photon API types |
| `src/models/User.ts` | `User` interface including all address + coordinate fields |
| `src/shared/geo.utils.ts` | `distanceKm(lat1, lon1, lat2, lon2)` — Haversine formula |
| `src/shared/address-autocomplete/address-autocomplete.component.ts` | Reusable CVA address autocomplete |
| `src/app/services/company-settings.service.ts` | `CompanySettings` including delivery zone fields |
| `src/app/pages/storefront/customer-profile.component.ts` | Customer self-service address form |
| `src/app/components/user-form.component.ts` | Admin user form (create / edit) |

---

## AddressResult Model

```ts
export interface AddressResult {
  displayName: string;  // full human-readable string stored in user.address
  lat:         number;
  lon:         number;
  // Structured fields auto-populated from Photon
  street?:     string;
  suburb?:     string;
  city?:       string;
  province?:   string;  // maps to SA province (Photon `state` field)
  postalCode?: string;
  country?:    string;
}
```

---

## Autocomplete Component

**Selector:** `<app-address-autocomplete>`  
**Location:** `src/shared/address-autocomplete/address-autocomplete.component.ts`  
**Implements:** `ControlValueAccessor` — works with both reactive forms (`formControlName`) and template forms (`ngModel`)

### Inputs

| Input | Type | Default | Purpose |
|---|---|---|---|
| `biasLat` | `number` | `-34.0793` | Photon ranking bias latitude (Somerset West) |
| `biasLon` | `number` | `18.8436` | Photon ranking bias longitude (Somerset West) |
| `maxDistanceKm` | `number` | `0` (off) | Rejects selections beyond this distance from bias point |
| `filterState` | `string \| null` | `null` | Client-side province filter after Photon responds |

### Emits

`AddressResult | null` via CVA `onChange`

### Photon API call

```
GET https://photon.komoot.io/api/
  ?q={query}
  &limit=8
  &lat={biasLat}
  &lon={biasLon}
  &zoom=12
  &location_bias_scale=0.1
  &bbox=18.4,-34.3,19.2,-33.6        <- hard-clips to Cape Town region
  &layer=house&layer=street&layer=locality
```

- `bbox` replaces `countrycode` — Photon does **not** support `countrycode` (that is a Nominatim parameter)
- `layer` filters out parks, mountains, countries from results
- `zoom=12` + `location_bias_scale=0.1` strongly favours addresses near the business

### UX features

- Debounced via `Subject<string>` + `debounceTime(300)` (correct pattern)
- Keyboard navigation: ArrowUp / ArrowDown / Enter / Escape
- Click-outside closes dropdown (`@HostListener`)
- Spinner during fetch, X clear button
- Out-of-range error message shown inline when `maxDistanceKm` is exceeded
- `setDisabledState()` implemented

---

## Data Flow — Address Save

```
User types in autocomplete
  -> Photon API (biased to business, bbox Cape Town, layers: house/street/locality)
  -> filterState ('Western Cape') applied client-side
  -> User selects a suggestion
  -> Distance check: distanceKm(biasLat, biasLon, result.lat, result.lon)
     If > maxDistanceKm: show inline error, emit null, stop
  -> Auto-fill:
       form.address     = result.displayName
       form.suburb      = result.suburb
       form.city        = result.city
       form.province    = result.province  (validated against SA provinces list)
       form.postal_code = result.postalCode
       form.country     = result.country
       form.latitude    = result.lat
       form.longitude   = result.lon
  -> On form save (customer profile or admin user form):
       distance_from_company_km = distanceKm(deliveryLat, deliveryLon, lat, lon)
       rounded to 2 decimal places
  -> Saved to DB on user record
```

---

## Checkout Eligibility Check

Because `distance_from_company_km` is pre-computed and stored, the runtime check is trivial — no Haversine needed at checkout:

```ts
if (user.distance_from_company_km > settings.deliveryRadiusKm) {
  // reject order — outside delivery zone
}
```

---

## Delivery Zone — Admin Settings

Accessible at **Admin → Settings → Delivery Zone**.

| Field | Description |
|---|---|
| Business Address | Autocomplete — populates `deliveryLat` / `deliveryLon` automatically |
| Latitude | Read-only, auto-populated from address selection |
| Longitude | Read-only, auto-populated from address selection |
| Max Delivery Radius (km) | `0` = unlimited |

> When the admin updates the business location, existing user `distance_from_company_km` values become stale. A batch recalculation job should be run server-side in that case.

---

## Customer Address Form Fields

Order of capture in both customer profile and admin user form:

| Field | Source |
|---|---|
| Business / Complex Name | Manual input |
| Unit / Flat Number | Manual input (optional) |
| Street Address | Autocomplete (`address` = `displayName`) |
| Suburb | Auto-filled from Photon, remains editable |
| City | Auto-filled from Photon, remains editable |
| Province | Auto-filled from Photon (SA provinces whitelist), remains editable |
| Postal Code | Auto-filled from Photon, remains editable |

`latitude`, `longitude`, `country`, and `distance_from_company_km` are set programmatically and not exposed as editable fields.

---

## Reusing the Autocomplete in Another Form

```ts
// 1. Import in your component
imports: [AddressAutocompleteComponent]

// 2. Signal to hold the pick
addressPick = signal<AddressResult | null>(null);

// 3. Handler
onAddressPick(result: AddressResult | null): void {
  this.addressPick.set(result);
  if (!result) return;
  this.form.address     = result.displayName;
  this.form.suburb      = result.suburb      ?? this.form.suburb;
  this.form.city        = result.city        ?? this.form.city;
  this.form.postal_code = result.postalCode  ?? this.form.postal_code;
  this.form.latitude    = String(result.lat);
  this.form.longitude   = String(result.lon);
}
```

```html
<app-address-autocomplete
  [biasLat]="delivery().deliveryLat"
  [biasLon]="delivery().deliveryLon"
  [maxDistanceKm]="delivery().deliveryRadiusKm"
  filterState="Western Cape"
  [(ngModel)]="form.address"
  (ngModelChange)="onAddressPick($event)"
/>
```

---

## Known Limitations

| Issue | Severity | Notes |
|---|---|---|
| `latitude`/`longitude` stored as TEXT | Low | Works — frontend uses `parseFloat()`. Recommend `DECIMAL(10,7)` in DB when convenient. |
| `suburb` from Photon can be inaccurate | Low | e.g. Photon returns "Fourways" for a Somerset West address. Field remains manually editable. |
| Delivery zone is a radius, not a polygon | Low — MVP acceptable | A polygon geofence is more accurate for real road coverage. Can be added later. |
| Stale distances if company address changes | Low — rare event | Requires a server-side batch recalculation. No automated trigger exists yet. |

---

## Future Enhancements

- Show delivery fee + estimated time at checkout based on `distance_from_company_km`
- Polygon delivery zone (geofence) instead of radius
- Reverse geocoding: drop a pin on a map → resolve to address
- Batch recalculate all `distance_from_company_km` when company address changes
- MySQL spatial index (`POINT SRID 4326` + `SPATIAL INDEX`) for backend zone queries at scale
