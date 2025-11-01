# Database Migration: Remove Weddings Table

## Summary
Successfully removed the `weddings` table and replaced all `wedding_id` foreign keys with `event_id` throughout the database.

## Migration File
`20251029000003_remove_weddings_table.sql`

## Changes Made

### 1. Dropped Tables
- ✅ **weddings** table - Completely removed (legacy table)

### 2. Removed Columns
- ✅ `families.wedding_id` - Removed (now uses `event_id`)
- ✅ `vendor_expenses.wedding_id` - Removed (now uses `event_id`)
- ✅ `general_expenses.wedding_id` - Removed (now uses `event_id`)

### 3. Dropped Indexes
- ✅ `idx_families_wedding_id`
- ✅ `idx_vendor_expenses_wedding_id`
- ✅ `idx_general_expenses_wedding_id`

### 4. Recreated Views
Updated views to use the `events` table instead of `weddings`:

#### v_family_guest_count
- No changes needed (doesn't reference events/weddings)
- Shows family and guest statistics

#### v_rsvp_summary (Updated)
**Before:** Referenced `weddings` table with `wedding_id`
```sql
FROM weddings w
LEFT JOIN families f ON w.wedding_id = f.wedding_id
```

**After:** References `events` table with `event_id`
```sql
FROM events e
LEFT JOIN families f ON e.event_id = f.event_id
```

**New Columns:**
- `event_id` (instead of wedding_id)
- `event_name` (instead of couple_name)
- `event_type` (new - shows event type: wedding, birthday, etc.)

### 5. Indexes Created
All foreign key indexes now use `event_id`:
- ✅ `idx_families_event_id`
- ✅ `idx_vendor_expenses_event_id`
- ✅ `idx_general_expenses_event_id`

## Current Database Structure

### Tables Using event_id
1. **families** - `event_id` (FK to events)
2. **vendor_expenses** - `event_id` (FK to events)
3. **general_expenses** - `event_id` (FK to events)

### Events Table (Primary)
- `event_id` - Primary key
- `event_name` - Event name (e.g., "John & Jane's Wedding")
- `event_type` - Type of event (wedding, birthday, anniversary, etc.)
- `event_date` - Date of the event
- `venue_name` - Venue name
- `venue_address` - Venue address
- `max_capacity` - Maximum guest capacity
- `rsvp_deadline` - RSVP deadline date

## Impact on Application Code

### Services Already Updated
- ✅ `expenseService.ts` - Already using `event_id`
- ✅ `eventService.ts` - Core event operations

### Services Requiring Update
The following services may still reference `wedding_id` and need to be updated:
- ⏳ `familyService.ts`
- ⏳ `guestService.ts`
- ⏳ `invitationService.ts`
- ⏳ `dashboardService.ts`

### Components Requiring Update
Any components that query or display wedding data should use events instead:
- ⏳ Guest Management components
- ⏳ Family Management components
- ⏳ Invitation components
- ⏳ Dashboard components

## Testing Checklist
- [ ] Verify families can be created with event_id
- [ ] Verify vendor expenses work with event_id
- [ ] Verify general expenses work with event_id
- [ ] Check guest management functionality
- [ ] Check RSVP functionality
- [ ] Verify reporting/dashboard displays correct data

## Rollback
If rollback is needed:
1. Restore the weddings table from migration `20250921104058_create_wedding_schema.sql`
2. Add wedding_id columns back to affected tables
3. Migrate data from events to weddings table
4. Update foreign key constraints

---
**Migration Applied**: October 29, 2025
**Status**: ✅ Complete
**Database**: Local Supabase instance
