# Implementation Guide: Updating Services for Event-Based Architecture

## Overview

This guide shows how to update existing services to support the new event-based multi-tenant architecture. All data queries must now filter by `event_id` to ensure proper data segregation.

## Step-by-Step Service Update

### 1. Import EventContext Hook

Add the EventContext hook to access the current event:

```typescript
// At the top of your service file or component
import { useEvent } from '@/contexts/EventContext'

// In your component/hook
function MyComponent() {
  const { currentEvent } = useEvent()
  
  // currentEvent.event_id is what you'll use for filtering
}
```

### 2. Update Service Functions

#### Example: Family Service

**Before (using wedding_id):**
```typescript
// src/services/familyService.ts
export async function getFamilies(weddingId: string) {
  const { data, error } = await supabase
    .from('families')
    .select('*')
    .eq('wedding_id', weddingId)
    .order('family_name')

  if (error) throw error
  return data
}
```

**After (using event_id):**
```typescript
// src/services/familyService.ts
export async function getFamilies(eventId: string) {
  const { data, error } = await supabase
    .from('families')
    .select('*')
    .eq('event_id', eventId)  // Changed to event_id
    .order('family_name')

  if (error) throw error
  return data
}
```

#### Example: Expense Service

**Before:**
```typescript
export async function getVendorExpenses(weddingId: string) {
  const { data, error } = await supabase
    .from('vendor_expenses')
    .select('*')
    .eq('wedding_id', weddingId)

  if (error) throw error
  return data
}
```

**After:**
```typescript
export async function getVendorExpenses(eventId: string) {
  const { data, error } = await supabase
    .from('vendor_expenses')
    .select('*')
    .eq('event_id', eventId)  // Use event_id instead
    
  if (error) throw error
  return data
}
```

### 3. Update Components to Use EventContext

#### Example: Dashboard Component

**Before:**
```typescript
function Dashboard() {
  const [weddingId, setWeddingId] = useState<string>('')
  
  useEffect(() => {
    // Fetch wedding ID somehow
    loadWeddingData(weddingId)
  }, [weddingId])
}
```

**After:**
```typescript
function Dashboard() {
  const { currentEvent } = useEvent()
  
  useEffect(() => {
    if (!currentEvent) return
    
    // Use currentEvent.event_id for all data fetching
    loadEventData(currentEvent.event_id)
  }, [currentEvent])
  
  // Show loading state while event loads
  if (!currentEvent) {
    return <LoadingSpinner />
  }
}
```

### 4. Update Custom Hooks

#### Example: useDashboard Hook

**Before:**
```typescript
export function useDashboard(weddingId: string) {
  const [stats, setStats] = useState({})
  
  useEffect(() => {
    fetchStats(weddingId)
  }, [weddingId])
  
  return { stats }
}
```

**After:**
```typescript
export function useDashboard() {
  const { currentEvent } = useEvent()
  const [stats, setStats] = useState({})
  
  useEffect(() => {
    if (!currentEvent) return
    
    fetchStats(currentEvent.event_id)
  }, [currentEvent])
  
  return { stats }
}
```

### 5. Update Create/Insert Operations

When creating new records, include the event_id:

**Before:**
```typescript
export async function createFamily(weddingId: string, familyData: FamilyInsert) {
  const { data, error } = await supabase
    .from('families')
    .insert({
      ...familyData,
      wedding_id: weddingId
    })
    .select()
    .single()
    
  if (error) throw error
  return data
}
```

**After:**
```typescript
export async function createFamily(eventId: string, familyData: FamilyInsert) {
  const { data, error } = await supabase
    .from('families')
    .insert({
      ...familyData,
      event_id: eventId,
      wedding_id: null  // Optional: maintain backward compatibility
    })
    .select()
    .single()
    
  if (error) throw error
  return data
}
```

## Service-by-Service Checklist

### ✅ Services to Update

- [ ] **familyService.ts**
  - `getFamilies()` - Add event_id filter
  - `createFamily()` - Include event_id in insert
  - `updateFamily()` - Verify event_id is preserved
  - `deleteFamily()` - No changes needed (RLS handles it)

- [ ] **guestService.ts**
  - Guests are filtered via families, so no direct changes needed
  - Verify joins include event_id filtering on families table

- [ ] **expenseService.ts**
  - `getVendorExpenses()` - Change to event_id
  - `getGeneralExpenses()` - Change to event_id
  - `createVendorExpense()` - Include event_id
  - `createGeneralExpense()` - Include event_id
  - `updateExpense()` - Verify event_id preservation

- [ ] **weddingService.ts**
  - `getWedding()` - Add event_id filter
  - `createWedding()` - Link to event_id
  - Consider: Wedding table is now secondary to events table

- [ ] **dashboardService.ts**
  - `getStats()` - Filter all queries by event_id
  - `getRecentRSVPs()` - Join through families with event_id

- [ ] **invitationService.ts**
  - No changes if using invitation_token
  - Token-based access is preserved in RLS policies

## Component Update Patterns

### Pattern 1: Direct EventContext Usage

```typescript
import { useEvent } from '@/contexts/EventContext'

function MyComponent() {
  const { currentEvent, loading } = useEvent()
  
  if (loading || !currentEvent) {
    return <LoadingSpinner />
  }
  
  return (
    <div>
      <h1>{currentEvent.event_name}</h1>
      {/* Use currentEvent.event_id for data fetching */}
    </div>
  )
}
```

### Pattern 2: Custom Hook with EventContext

```typescript
// hooks/useMyData.ts
import { useEvent } from '@/contexts/EventContext'

export function useMyData() {
  const { currentEvent } = useEvent()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    if (!currentEvent) return
    
    async function loadData() {
      setLoading(true)
      try {
        const result = await fetchData(currentEvent.event_id)
        setData(result)
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    
    loadData()
  }, [currentEvent])
  
  return { data, loading, eventId: currentEvent?.event_id }
}
```

### Pattern 3: Conditional Rendering

```typescript
function DataDisplay() {
  const { currentEvent } = useEvent()
  
  // Don't render if no event selected
  if (!currentEvent) {
    return (
      <div className="text-center p-8">
        <p>Please select an event to view data</p>
        <Button onClick={() => navigate('/events')}>
          Select Event
        </Button>
      </div>
    )
  }
  
  return <DataTable eventId={currentEvent.event_id} />
}
```

## Testing Your Updates

### 1. Test Data Isolation

```typescript
// Create test helper
async function testDataIsolation() {
  // User 1 creates Event A
  const eventA = await createEvent({ event_name: 'Event A' })
  
  // User 2 creates Event B
  const eventB = await createEvent({ event_name: 'Event B' })
  
  // Add data to Event A
  await createFamily(eventA.event_id, { family_name: 'Family A' })
  
  // Switch to Event B
  await switchEvent(eventB.event_id)
  
  // Verify Family A is not visible
  const families = await getFamilies(eventB.event_id)
  assert(families.length === 0, 'Data isolation failed')
}
```

### 2. Test Event Switching

```typescript
async function testEventSwitch() {
  const { currentEvent, switchEvent } = useEvent()
  
  const initialEventId = currentEvent.event_id
  const otherEvent = userEvents.find(e => e.event_id !== initialEventId)
  
  await switchEvent(otherEvent.event_id)
  
  // Verify UI updates
  assert(currentEvent.event_id === otherEvent.event_id)
}
```

### 3. Test RLS Policies

```sql
-- In Supabase SQL editor
-- Set user context
SELECT set_config('request.jwt.claims', '{"sub": "user-uuid-here"}', true);

-- Try to access another user's event data
SELECT * FROM families WHERE event_id = 'different-user-event-id';
-- Should return empty (blocked by RLS)
```

## Common Pitfalls

### ❌ Don't: Hard-code event IDs
```typescript
const families = await getFamilies('hardcoded-event-id')  // BAD
```

### ✅ Do: Use currentEvent from context
```typescript
const { currentEvent } = useEvent()
const families = await getFamilies(currentEvent.event_id)  // GOOD
```

### ❌ Don't: Forget to handle null event
```typescript
const { currentEvent } = useEvent()
const data = await fetchData(currentEvent.event_id)  // Crashes if null
```

### ✅ Do: Check for null before using
```typescript
const { currentEvent } = useEvent()
if (!currentEvent) return null
const data = await fetchData(currentEvent.event_id)  // SAFE
```

### ❌ Don't: Use old wedding_id references
```typescript
.eq('wedding_id', weddingId)  // OLD APPROACH
```

### ✅ Do: Use event_id
```typescript
.eq('event_id', eventId)  // NEW APPROACH
```

## Migration Checklist

Use this checklist when updating services:

```
Service: _________________

□ Import useEvent hook if in component
□ Replace wedding_id parameters with event_id
□ Update all .eq('wedding_id', ...) to .eq('event_id', ...)
□ Include event_id in INSERT operations
□ Add null checks for currentEvent
□ Update TypeScript types/interfaces
□ Test with multiple events
□ Verify data isolation
□ Update related tests
□ Document changes
```

## Example: Complete Service Update

Here's a complete before/after for `familyService.ts`:

```typescript
// BEFORE
import { supabase } from '@/lib/supabase'

export async function getFamilies(weddingId: string) {
  const { data, error } = await supabase
    .from('families')
    .select('*')
    .eq('wedding_id', weddingId)
  
  if (error) throw error
  return data
}

export async function createFamily(weddingId: string, familyData: any) {
  const { data, error } = await supabase
    .from('families')
    .insert({ ...familyData, wedding_id: weddingId })
    .select()
    .single()
  
  if (error) throw error
  return data
}
```

```typescript
// AFTER
import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/database.types'

type Family = Database['public']['Tables']['families']['Row']
type FamilyInsert = Database['public']['Tables']['families']['Insert']

/**
 * Get all families for a specific event
 * @param eventId - The event ID to filter families by
 */
export async function getFamilies(eventId: string): Promise<Family[]> {
  const { data, error } = await supabase
    .from('families')
    .select('*')
    .eq('event_id', eventId)  // UPDATED
    .order('family_name')
  
  if (error) {
    console.error('Error fetching families:', error)
    throw error
  }
  
  return data || []
}

/**
 * Create a new family for an event
 * @param eventId - The event ID to associate the family with
 * @param familyData - Family information to insert
 */
export async function createFamily(
  eventId: string, 
  familyData: Omit<FamilyInsert, 'event_id'>
): Promise<Family> {
  const { data, error } = await supabase
    .from('families')
    .insert({ 
      ...familyData, 
      event_id: eventId,  // UPDATED
      wedding_id: null    // Optional: for backward compatibility
    })
    .select()
    .single()
  
  if (error) {
    console.error('Error creating family:', error)
    throw error
  }
  
  return data
}
```

## Next Steps

1. **Run the migration**: Apply the database migration first
2. **Update services one by one**: Use this guide for each service
3. **Test thoroughly**: Verify data isolation and event switching
4. **Update documentation**: Document any service-specific changes
5. **Monitor errors**: Watch for RLS-related errors in production

## Support

If you encounter issues:
- Check the EVENT_ARCHITECTURE.md for overall design
- Review RLS policies in the migration file
- Test queries in Supabase SQL editor
- Verify EventContext is properly wrapped in App.tsx

Good luck with the migration! 🚀
