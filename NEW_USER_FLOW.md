# New User Onboarding Flow

## Overview

New users are **NOT** automatically attached to any existing events in the database. Each user must create their own event(s) from scratch. This ensures complete data isolation and prevents unauthorized access to other users' data.

## User Flow

### 1. Sign Up
```
User visits /signup
  ↓
Fills in email and password
  ↓
Clicks "Create account"
  ↓
Account created in auth.users table
  ↓
Redirects to /dashboard
```

### 2. First Login / Event Setup
```
User redirected to /dashboard
  ↓
ProtectedRoute checks authentication ✓
  ↓
ProtectedRoute checks for events via EventContext
  ↓
No events found (userEvents.length === 0)
  ↓
ProtectedRoute renders EventSetup component
  ↓
User completes EventSetup wizard:
  - Step 1: Select event type
  - Step 2: Enter event details
  ↓
Event created via createEvent()
  ↓
Event associated with user in user_events table
  ↓
EventContext refreshes
  ↓
User sees dashboard with their new event
```

### 3. Subsequent Logins
```
User logs in
  ↓
EventContext loads user's events
  ↓
Primary event auto-selected
  ↓
Dashboard shows data for primary event
```

## Key Components

### ProtectedRoute (Updated)
```typescript
export function ProtectedRoute({ children, requireEvent = true }) {
  const { user } = useAuth()
  const { userEvents, currentEvent, refreshEvents } = useEvent()
  
  // Not authenticated → redirect to /login
  if (!user) {
    return <Navigate to="/login" />
  }
  
  // Authenticated but no events → show EventSetup
  if (requireEvent && userEvents.length === 0) {
    return <EventSetup onComplete={refreshEvents} showSkip={false} />
  }
  
  // Authenticated with events → show protected content
  return <>{children}</>
}
```

**Key Changes:**
- ✅ Checks if user has any events
- ✅ Forces EventSetup for users with no events
- ✅ `showSkip={false}` prevents skipping event creation
- ✅ No default/sample events provided

### EventSetup Component
```typescript
<EventSetup 
  onComplete={async () => {
    await refreshEvents()  // Reload user's events
  }}
  showSkip={false}  // Don't allow skipping for new users
/>
```

**Features:**
- Step 1: Visual event type selection (9 types)
- Step 2: Event details form
- Creates event via `createEvent()` service
- Automatically associates event with current user
- Sets as primary event (first event)

### EventContext
```typescript
const loadEvents = async () => {
  // Load user's events
  const events = await getUserEvents()
  
  if (events.length > 0) {
    // User has events - load primary
    const primary = await getPrimaryEvent()
    setCurrentEvent(primary)
  } else {
    // User has no events - must create one
    setCurrentEvent(null)
  }
}
```

**Behavior:**
- ✅ Loads only events associated with current user
- ✅ Returns empty array for new users
- ✅ Triggers EventSetup flow via ProtectedRoute
- ✅ Auto-selects primary event for returning users

## Database Guarantees

### 1. No Sample Data
```sql
-- Sample data removed from migration
-- New users start with empty tables
SELECT * FROM events;  -- Empty for new users
SELECT * FROM user_events;  -- Empty for new users
```

### 2. User-Event Association Required
```sql
-- All events must be associated with a user
INSERT INTO events (...) VALUES (...);  -- Creates event
INSERT INTO user_events (user_id, event_id, role) 
  VALUES (auth.uid(), event_id, 'owner');  -- Links to user
```

### 3. Row Level Security (RLS)
```sql
-- Users can only see their own events
CREATE POLICY "Users can view their events" ON events
  FOR SELECT USING (
    event_id IN (
      SELECT event_id FROM user_events 
      WHERE user_id = auth.uid()
    )
  );
```

**Protection:**
- ✅ User A cannot see User B's events
- ✅ Database-level enforcement (not app-level)
- ✅ Queries automatically filtered by user
- ✅ No risk of data leakage

## Testing the Flow

### Test 1: New User Sign Up
```
1. Sign up with new email
2. Verify redirected to EventSetup
3. Complete event creation
4. Verify dashboard shows your event
5. Check database:
   - 1 event in events table
   - 1 row in user_events (linking you to event)
   - 0 families, guests, expenses (start fresh)
```

### Test 2: Multiple Users
```
User A:
1. Sign up as user_a@test.com
2. Create "Wedding A"
3. Add families/guests

User B:
1. Sign up as user_b@test.com
2. Create "Wedding B"
3. Try to query User A's data:
   
   const { data } = await supabase
     .from('families')
     .select('*')
     .eq('event_id', 'user-a-event-id')
   
   // Result: [] (empty - blocked by RLS)
```

### Test 3: Event Isolation
```
1. Create Event 1
2. Add families to Event 1
3. Create Event 2
4. Switch to Event 2
5. Verify families list is empty
6. Switch back to Event 1
7. Verify families reappear
```

## Comparison: Before vs After

### Before (Single Event System)
```
Sign Up → Auto-attached to sample wedding
         ↓
         All users share same wedding
         ↓
         Security risk!
```

### After (Multi-Event System)
```
Sign Up → Create YOUR event
         ↓
         Your event, your data
         ↓
         Complete isolation ✓
```

## Common Scenarios

### Scenario 1: User with No Events
**Trigger**: New signup, or user deleted all events

**Flow**:
```
Login → ProtectedRoute → EventSetup → Create Event → Dashboard
```

### Scenario 2: User with One Event
**Trigger**: Normal user with single event

**Flow**:
```
Login → EventContext loads event → Auto-select as primary → Dashboard
```

### Scenario 3: User with Multiple Events
**Trigger**: User created multiple events

**Flow**:
```
Login → EventContext loads events → Select primary event → Dashboard
       ↓
       Can switch events via sidebar dropdown
```

### Scenario 4: User Deleted All Events
**Trigger**: User deleted their last event

**Flow**:
```
Next page navigation → ProtectedRoute → EventSetup → Create Event
```

## Security Checklist

- [x] No sample data inserted by migration
- [x] New users cannot access existing events
- [x] Each user creates their own events
- [x] RLS policies enforce user-event association
- [x] EventSetup cannot be skipped for new users
- [x] User-event link created atomically
- [x] No hard-coded event IDs in code
- [x] Database functions verify user ownership

## Migration Status

### Applied Migrations
1. `20251029000000_create_events_system.sql` - Core event system
2. `20251029000001_remove_sample_data.sql` - Clean up sample data

### What Changed
- ✅ Sample wedding removed from migration
- ✅ New users start with zero events
- ✅ ProtectedRoute forces event creation
- ✅ SignupForm redirects to dashboard (→ EventSetup)
- ✅ EventContext handles empty events list

## Troubleshooting

### Issue: User stuck in EventSetup loop
**Cause**: Event creation failing
**Fix**: Check browser console for errors, verify database permissions

### Issue: User sees someone else's event
**Cause**: RLS policies not applied
**Fix**: Verify RLS enabled: `ALTER TABLE events ENABLE ROW LEVEL SECURITY;`

### Issue: EventSetup doesn't appear
**Cause**: ProtectedRoute not checking events
**Fix**: Verify EventContext is wrapped in App.tsx

### Issue: Can't create event
**Cause**: Database function permissions
**Fix**: Verify `GRANT EXECUTE ON FUNCTION create_event_with_user TO authenticated;`

## Code Checklist for Developers

When working with events:

```typescript
// ✅ CORRECT - Use EventContext
import { useEvent } from '@/contexts/EventContext'

function MyComponent() {
  const { currentEvent } = useEvent()
  
  if (!currentEvent) {
    return <div>Please create an event</div>
  }
  
  // Use currentEvent.event_id for queries
}

// ❌ WRONG - Hard-coded event ID
function MyComponent() {
  const eventId = 'some-uuid'  // DON'T DO THIS
  const data = fetchData(eventId)
}

// ❌ WRONG - Assume event exists
function MyComponent() {
  const { currentEvent } = useEvent()
  const data = fetchData(currentEvent.event_id)  // Crashes if null!
}
```

## Summary

✅ **New users are isolated** - Each user creates their own events
✅ **No sample data** - Database starts clean for each user  
✅ **Enforced onboarding** - Users must create event before accessing app
✅ **Database security** - RLS prevents unauthorized access
✅ **Complete isolation** - User A cannot see User B's data

The system now ensures that newly created email accounts must create their own events and are **not directly attached to any existing events** in the database.
