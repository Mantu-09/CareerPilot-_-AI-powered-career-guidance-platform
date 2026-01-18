# PG & Hostel Finder - Feature Documentation

## Overview

The PG & Hostel Finder is a comprehensive accommodation discovery platform integrated into CareerPilot, designed to help students find verified PG (Paying Guest) accommodations and hostels across India.

## Architecture

### Backend Service

**Port:** 3009  
**Base URL:** `/api/v1/accommodation`

#### Database Models

1. **PropertyOwner** - PG/Hostel owners with verification status
2. **Property** - Main property listing with 50+ fields
3. **Room** - Individual room configurations  
4. **Amenity** - Master amenity list with categories
5. **PropertyImage** - Property images with types
6. **PropertyInquiry** - Student inquiries and visit requests
7. **PropertyReview** - Ratings and reviews (7 categories)
8. **Booking** - Booking workflow management
9. **SavedProperty** - Wishlist functionality

### API Endpoints

#### Properties
- `GET /properties` - List properties with pagination
- `GET /properties/:id` - Get property details (supports UUID or slug)
- `POST /properties` - Create new property
- `PUT /properties/:id` - Update property
- `DELETE /properties/:id` - Delete property
- `GET /properties/featured` - Get featured properties
- `GET /properties/popular-cities` - Get popular cities with counts

#### Search
- `GET /search` - Advanced search with filters
- `GET /search/suggestions` - Autocomplete suggestions
- `GET /search/filters` - Get filter options
- `GET /search/near-college` - Search near a college

#### Owners
- `POST /owners/register` - Register new owner
- `GET /owners/profile` - Get owner profile
- `PUT /owners/profile` - Update profile
- `GET /owners/dashboard` - Dashboard stats
- `GET /owners/properties` - Owner's properties
- `POST /owners/verify` - Submit verification

#### Bookings
- `POST /bookings` - Create booking
- `GET /bookings/:id` - Get booking details
- `GET /bookings/student` - Student's bookings
- `GET /bookings/property/:propertyId` - Property bookings
- `PATCH /bookings/:id/status` - Update booking status
- `DELETE /bookings/:id` - Cancel booking

#### Inquiries & Interactions
- `POST /inquiries` - Create inquiry
- `GET /inquiries/student` - Student's inquiries
- `GET /inquiries/owner` - Owner's inquiries
- `POST /wishlist/:propertyId` - Add to wishlist
- `DELETE /wishlist/:propertyId` - Remove from wishlist
- `GET /wishlist` - Get wishlist
- `POST /reviews` - Create review
- `GET /reviews/:propertyId` - Property reviews

### Frontend Pages

#### Public Pages
1. **AccommodationSearchPage** (`/accommodation`)
   - Hero search section with city autocomplete
   - Filter sidebar (property type, gender, budget, amenities)
   - Grid/List view toggle
   - Popular cities section
   - Responsive design

2. **PropertyDetailPage** (`/accommodation/:id`)
   - Image gallery with lightbox
   - Property overview with highlights
   - Room types and availability
   - Amenities grid
   - Location with nearby info
   - Owner profile card
   - Inquiry modal
   - Call/WhatsApp buttons

#### PG Owner Portal (`/pg-owner/*`)
1. **Dashboard** - Stats, recent inquiries, quick actions
2. **Properties** - Property list with management
3. **Inquiries** - Inquiry management with contact options
4. **Bookings** - Booking management
5. **Reviews** - Review management
6. **Settings** - Profile settings

## Search Features

### Filters
- City, Locality
- Property Type (PG, Hostel, Flat, Room)
- Gender (Boys, Girls, Co-ed)
- Budget Range
- Room Type (Single, Double, Triple, 4+)
- Amenities (WiFi, AC, Attached Bath, etc.)
- Food Availability
- Verified Properties Only

### Sorting Options
- Relevance
- Price: Low to High
- Price: High to Low
- Top Rated
- Newest First

### Location-based Search
- Search by city name
- Search near college/institute
- Distance calculation using Haversine formula
- Metro/Railway station proximity

## Data Seeding

Run the seed script to populate sample data:

```bash
cd backend/accommodation-service
npm run seed
```

This creates:
- 17 amenities
- 3 sample owners
- 5 sample properties
- 6 sample rooms
- Property images

## Running the Service

### Development
```bash
cd backend/accommodation-service
npm install
npm run dev
```

### Production
```bash
npm run build
npm start
```

## Environment Variables

```env
NODE_ENV=development
PORT=3009
DATABASE_URL=postgresql://user:pass@localhost:5432/careerpilot
CORS_ORIGIN=http://localhost:3000
JWT_SECRET=your-secret-key
```

## Integration Points

### Navigation
- Added to Navbar under "Education" dropdown
- Added as feature card on HomePage

### Routes in App.tsx
```tsx
<Route path="/accommodation" element={<AccommodationSearchPage />} />
<Route path="/accommodation/:id" element={<PropertyDetailPage />} />
<Route path="/pg" element={<AccommodationSearchPage />} /> // Alias
<Route path="/pg-owner/*" element={<PGOwnerLayout />} />
```

## Future Enhancements

### Phase 2 - Advanced Features
- [ ] Map view with markers
- [ ] Virtual tour integration
- [ ] Online booking with payment
- [ ] Rent agreement generation

### Phase 3 - Mobile & Trust
- [ ] React Native mobile app
- [ ] Push notifications
- [ ] Document verification system
- [ ] Background checks

### Phase 4 - AI & Analytics
- [ ] AI-powered recommendations
- [ ] Price prediction
- [ ] Demand forecasting
- [ ] Sentiment analysis

### Phase 5 - Monetization
- [ ] Featured listings
- [ ] Premium owner subscriptions
- [ ] Lead generation services
- [ ] Partner integrations

## Tech Stack

### Backend
- Node.js + Express + TypeScript
- Sequelize ORM
- PostgreSQL (SQLite fallback)
- Slugify for URL generation
- Multer for image uploads

### Frontend
- React 18 + TypeScript
- React Router v6
- Framer Motion
- Tailwind CSS
- Lucide Icons

## File Structure

```
backend/accommodation-service/
├── package.json
├── tsconfig.json
└── src/
    ├── index.ts
    ├── config/
    │   ├── config.ts
    │   └── database.ts
    ├── models/
    │   ├── index.ts
    │   ├── PropertyOwner.model.ts
    │   ├── Property.model.ts
    │   ├── Room.model.ts
    │   ├── Amenity.model.ts
    │   ├── PropertyImage.model.ts
    │   ├── PropertyInquiry.model.ts
    │   ├── PropertyReview.model.ts
    │   ├── Booking.model.ts
    │   └── SavedProperty.model.ts
    ├── controllers/
    │   ├── property.controller.ts
    │   ├── search.controller.ts
    │   ├── owner.controller.ts
    │   ├── booking.controller.ts
    │   └── inquiry.controller.ts
    ├── routes/
    │   ├── index.ts
    │   ├── property.routes.ts
    │   ├── search.routes.ts
    │   ├── owner.routes.ts
    │   ├── booking.routes.ts
    │   └── interaction.routes.ts
    └── scripts/
        └── seed.ts

frontend/src/pages/
├── accommodation/
│   ├── index.ts
│   ├── AccommodationSearchPage.tsx
│   └── PropertyDetailPage.tsx
└── pg-owner/
    └── index.tsx
```

## API Examples

### Search Properties
```bash
GET /api/v1/accommodation/search?city=Delhi&gender=male&minRent=5000&maxRent=15000
```

### Get Property Details
```bash
GET /api/v1/accommodation/properties/green-valley-pg-for-boys
```

### Create Inquiry
```bash
POST /api/v1/accommodation/inquiries
{
  "property_id": "uuid",
  "name": "Rohit Kumar",
  "phone": "9876543210",
  "message": "Looking for a single room"
}
```

---

**Version:** 1.0.0  
**Last Updated:** January 2025  
**Author:** CareerPilot Team
