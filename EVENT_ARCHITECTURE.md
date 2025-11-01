# Event-Based Multi-Tenant Architecture

## Overview

The application has been redesigned to support **multi-event management**, allowing users to create and manage multiple events (weddings, birthdays, anniversaries, etc.) from a single account. This document explains the new architecture and how to use it.

## Architecture Components

### 1. Database Structure

#### Core Tables

**`events`** - Main event table
- `event_id` (UUID, PK): Unique event identifier
- `event_name` (VARCHAR): Name of the event
- `event_type` (ENUM): Type of event (wedding, birthday, anniversary, etc.)
- `event_date` (DATE): Date of the event
- `venue_name`, `venue_address`: Location details
- `max_capacity` (INTEGER): Maximum guest capacity
- `description` (TEXT): Additional event details

**`user_events`** - Junction table for user-event associations
- `user_event_id` (UUID, PK): Unique association identifier
- `user_id` (UUID, FK → auth.users): User who has access
- `event_id` (UUID, FK → events): Associated event
- `role` (VARCHAR): User's role (owner, co-host, viewer)
- `is_primary` (BOOLEAN): Marks the user's default event

#### Updated Tables

All data tables now include an `event_id` field to segregate data by event:
- `weddings` - Wedding-specific details (backward compatible)
- `families` - Guest family groups
- `guests` - Individual guest information
- `vendor_expenses` - Vendor payments and contracts
- `general_expenses` - Miscellaneous expenses
- `rsvps` - RSVP submissions
- `guest_responses` - Individual guest responses

### 2. Row Level Security (RLS)

**Data Isolation**: Each table's RLS policies ensure users can only access data from events they're associated with:

```sql
-- Example policy for families table
CREATE POLICY "Users can access families from their events" ON families
    FOR ALL USING (
        event_id IN (
            SELECT event_id FROM user_events 
            WHERE user_id = auth.uid()
        )
    );
```

**Guest Access**: Invitation token-based access is preserved for guests viewing their invitations.

### 3. Application Layer

#### EventContext (`src/contexts/EventContext.tsx`)

Global state management for the current event:
- `currentEvent`: The currently selected event
- `userEvents`: All events the user has access to
- `switchEvent(eventId)`: Switch to a different event
- `refreshEvents()`: Reload event list
- `hasMultipleEvents`: Boolean indicating if user has multiple events

```tsx
import { useEvent } from '@/contexts/EventContext'

function MyComponent() {
  const { currentEvent, switchEvent, userEvents } = useEvent()
  
  // Use currentEvent.event_id for filtering data
  // Call switchEvent(eventId) to change active event
}
```

#### EventService (`src/services/eventService.ts`)

Service layer for event operations:
- `getUserEvents()`: Get all events for current user
- `getPrimaryEvent()`: Get user's primary/default event
- `setPrimaryEvent(eventId)`: Set an event as primary
- `createEvent(eventData, isPrimary)`: Create new event
- `updateEvent(eventId, updates)`: Update event details
- `deleteEvent(eventId)`: Delete event (cascades to all related data)
- `hasEvents()`: Check if user has any events
- `getEventTypes()`: Get available event types

### 4. UI Components

#### EventSetup (`src/components/events/EventSetup.tsx`)
Two-step wizard for creating new events:
1. Select event type (wedding, birthday, etc.)
2. Enter event details (name, date, venue, capacity)

```tsx
<EventSetup 
  onComplete={() => handleEventCreated()}
  showSkip={true}
  onSkip={() => handleSkip()}
/>
```

#### EventSelector (`src/components/events/EventSelector.tsx`)
Visual card-based interface for viewing and switching between events:
- Shows event type, name, date, venue
- Displays family/guest counts
- Indicates currently active event
- Click to switch events

#### DashboardLayout Updates
- Event switcher dropdown in sidebar (when user has multiple events)
- Quick access to switch between events
- "View All Events" link to EventsPage

## User Workflows

### First-Time User (Sign Up)

1. User creates account via signup form
2. After authentication, redirect to EventSetup
3. User selects event type and fills in details
4. First event is automatically set as primary
5. User is redirected to dashboard for that event

### Returning User (Login)

1. User logs in
2. System loads user's events via EventContext
3. Primary event is automatically selected
4. Dashboard shows data for primary event
5. User can switch events via sidebar dropdown or `/events` page

### Creating Additional Events

1. Navigate to `/events` page or use sidebar
2. Click "Create New Event"
3. Complete EventSetup wizard
4. New event is created and can be set as primary
5. Switch to new event to start managing it

### Switching Between Events

**Method 1: Sidebar Dropdown (Quick Switch)**
- Click event name in sidebar
- Select different event from dropdown
- Dashboard immediately reflects selected event

**Method 2: Events Page (Full View)**
- Navigate to `/events`
- View all events as cards
- Click on event card to switch
- Redirected to dashboard with new event active

## Data Segregation

### How It Works

1. **Event Selection**: User selects an event (stored in EventContext)
2. **Service Layer**: Services use `currentEvent.event_id` to filter queries
3. **RLS Enforcement**: Database policies ensure users can only access their events
4. **UI Rendering**: Components show only data for the current event

### Example: Fetching Families

```tsx
// In familyService.ts
import { useEvent } from '@/contexts/EventContext'

export async function getFamilies() {
  const { currentEvent } = useEvent()
  
  if (!currentEvent) {
    throw new Error('No event selected')
  }

  const { data, error } = await supabase
    .from('families')
    .select('*')
    .eq('event_id', currentEvent.event_id)  // Filter by current event
    .order('family_name')

  if (error) throw error
  return data
}
```

## Migration Path

### For Existing Data

The migration automatically:
1. Creates events from existing weddings
2. Links all families, expenses, and RSVPs to their events
3. Maintains backward compatibility with `wedding_id`
4. Creates `event_id` foreign keys for all relevant tables

### For New Installations

1. User signs up → EventSetup flow
2. Creates first event → Associated via `user_events`
3. All subsequent data creation includes `event_id`

## Security Considerations

### Row Level Security (RLS)

- **Enabled on all tables**: Prevents unauthorized data access
- **Event-based filtering**: Users only see data from their events
- **Role-based access**: Future expansion for co-hosts and viewers
- **Invitation tokens**: Preserved for guest RSVP access

### Authorization Levels

1. **Owner**: Full CRUD access to event and all related data
2. **Co-host** (future): Limited management capabilities
3. **Viewer** (future): Read-only access

## API Functions

### Database Functions

**`create_event_with_user()`**
Creates event and user association in a single transaction:
```sql
SELECT create_event_with_user(
  p_user_id := auth.uid(),
  p_event_name := 'My Wedding',
  p_event_type := 'wedding',
  p_event_date := '2025-12-15',
  p_venue_name := 'Grand Hall',
  p_max_capacity := 150,
  p_is_primary := true
);
```

**`set_primary_event(user_id, event_id)`**
Sets an event as the user's primary event

**`get_primary_event(user_id)`**
Returns the user's primary event ID

### Views

**`v_user_events`**
Combines user_events with event details and statistics:
- Event information
- User's role
- Family count
- Guest count

## Frontend Integration

### App.tsx Structure

```tsx
<AuthProvider>
  <EventProvider>  {/* Wraps entire app for event context */}
    <Router>
      <Routes>
        <Route path="/events" element={<EventsPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Other routes... */}
      </Routes>
    </Router>
  </EventProvider>
</AuthProvider>
```

### Using EventContext in Components

```tsx
import { useEvent } from '@/contexts/EventContext'

function MyComponent() {
  const { 
    currentEvent,      // Current active event
    userEvents,        // All user's events
    switchEvent,       // Function to switch events
    refreshEvents,     // Reload events
    loading,           // Loading state
    error,             // Error state
    hasMultipleEvents  // Boolean for UI conditionals
  } = useEvent()

  // Filter data by currentEvent.event_id
  // Show event switcher if hasMultipleEvents
  // Handle loading/error states
}
```

## Testing the Implementation

### 1. Apply Database Migration

```bash
# Run the migration
supabase db push

# Or if using local development
supabase migration up
```

### 2. Test Event Creation

1. Sign up as new user
2. Complete EventSetup flow
3. Verify event appears in database
4. Check user_events association

### 3. Test Event Switching

1. Create multiple events
2. Switch between events using sidebar
3. Verify dashboard data changes
4. Check that data is properly filtered

### 4. Test Data Isolation

1. Create two users
2. Each creates an event
3. Verify User A cannot see User B's data
4. Test RLS policies in database

## Troubleshooting

### "No event selected" Error

**Cause**: EventContext hasn't loaded yet or user has no events
**Solution**: 
- Check loading state before accessing currentEvent
- Redirect to EventSetup if user has no events

### Data Not Appearing

**Cause**: Missing event_id in query or RLS blocking access
**Solution**:
- Ensure queries filter by `currentEvent.event_id`
- Verify user_events association exists
- Check RLS policies in database

### Event Switch Not Updating UI

**Cause**: Components not re-rendering after event switch
**Solution**:
- Ensure components use `useEvent()` hook
- Call `refreshEvents()` after creating new event
- Check dependency arrays in useEffect

## Future Enhancements

### Planned Features

1. **Event Sharing**: Invite co-hosts to manage events
2. **Event Templates**: Quick setup based on event type
3. **Event Archiving**: Archive completed events
4. **Event Duplication**: Copy event setup to new event
5. **Role-Based Permissions**: Granular access control
6. **Event Dashboard**: Overview of all events
7. **Event Timeline**: Track planning milestones

### API Considerations

- RESTful endpoints for event management
- Webhooks for event updates
- Export/import event data
- Multi-tenant analytics

## Summary

The event-based architecture provides:

✅ **Multi-event support**: Manage unlimited events per user
✅ **Data segregation**: Secure, isolated data per event
✅ **Flexible event types**: Weddings, birthdays, and 7 more types
✅ **Easy switching**: Seamless navigation between events
✅ **Scalable design**: Supports future enhancements
✅ **Backward compatible**: Existing wedding data preserved
✅ **Secure by default**: RLS policies enforce data isolation

For questions or issues, refer to the codebase documentation or contact the development team.
