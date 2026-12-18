# 🧪 Testing Guide - Unified Delivery Ecosystem

Complete guide for testing all features and scenarios in the prototype.

## 🎯 Quick Test Scenarios

### Scenario A: Successful Dual Match (≥70% Overlap)

**Purpose**: Demonstrate successful route overlap matching with discounts

**Steps**:
1. Click "Scenario A" button in demo controls
2. Wait 1 second for first request to appear
3. Wait another 1 second for second request
4. Observe 4-second matching window

**Expected Results**:
- ✅ User App shows "🔍 Searching..." for both requests
- ✅ After ~4 seconds, status changes to "✓ DUAL MATCH"
- ✅ Order price: ~~₹150~~ **₹127** (15% discount = ₹23 saved)
- ✅ Ride price: ~~₹80~~ **₹72** (10% discount = ₹8 saved)
- ✅ Overlap percentage displayed: ~75-85%
- ✅ Blinkit Driver App shows dual task card with both requests
- ✅ Rapido Driver App shows dual task card with both requests
- ✅ Incentive shown: ₹40-55
- ✅ Extra detour time: 2-5 minutes
- ✅ Logs show: "DUAL MATCH FOUND! Rider [name] matched..."

**What to Check**:
- Green badges on all three apps
- Strikethrough original prices
- Matched request IDs shown
- Map markers update
- Driver can accept/reject

---

### Scenario B: No Match (Route Overlap <70%)

**Purpose**: Demonstrate fallback to single-task when routes don't overlap enough

**Steps**:
1. Click "Scenario B" button
2. Wait for both requests to be created
3. Observe matching attempt

**Expected Results**:
- ✅ User App shows "🔍 Searching..." initially
- ✅ After 4 seconds, status changes to "Proceeding"
- ✅ NO discount applied - full prices shown
- ✅ Each request assigned to separate rider
- ✅ No dual task cards appear on driver apps
- ✅ Logs show: "Single task assigned: Rider [name] → Request [id]"

**What to Check**:
- Blue "Proceeding" badges (not green "DUAL MATCH")
- Original prices unchanged
- Two different riders assigned
- No overlap percentage shown

---

### Scenario C: Driver Rejects Dual Task

**Purpose**: Test rejection handling and re-matching logic

**Steps**:
1. Click "Scenario C" button
2. Wait for dual match to appear on driver apps
3. Click "✗ Reject" button on one of the driver cards
4. Observe system response

**Expected Results**:
- ✅ Initial dual match found and displayed
- ✅ After rejection, requests reset to "🔍 Searching..."
- ✅ System attempts to find another match
- ✅ If no other match, falls back to single tasks
- ✅ Logs show: "✗ Rider [name] REJECTED dual task. Re-matching..."
- ✅ Rejecting rider returns to "Available" status

**What to Check**:
- Rejection logs appear immediately
- Requests don't get stuck in "matched" state
- Alternative assignment happens
- User sees updated status

---

### Scenario D: User Cancels After Match

**Purpose**: Test cancellation handling and reassignment

**Steps**:
1. Click "Scenario D" button
2. Wait for dual match to appear
3. System will simulate user cancellation
4. Observe reassignment flow

**Expected Results**:
- ✅ Initial dual match created
- ✅ One request marked as "cancelled"
- ✅ Remaining request reset to "searching"
- ✅ System attempts to reassign remaining request
- ✅ Logs show: "Request [id] CANCELLED. Reassigning [other-id]..."
- ✅ Driver freed up for new tasks

**What to Check**:
- Cancelled request removed from active list
- Partner request gets reassigned
- No orphaned tasks
- Driver status updates correctly

---

## 🔬 Manual Testing Procedures

### Test 1: Order Placement (Instant)

**Steps**:
1. Go to User App → Order tab
2. Select "Tasty Bites" restaurant
3. Select "Parel Office" as delivery location
4. Choose "⚡ Instant Delivery" (no discount)
5. Click "Place Order"

**Expected**:
- Request appears in "Active Requests" section
- Status: "Proceeding" (no matching attempted)
- Full price shown (₹150)
- Assigned to nearest Blinkit/hybrid rider
- ETA: 15 minutes

---

### Test 2: Order Placement (Flexible with Discount)

**Steps**:
1. Go to User App → Order tab
2. Select "Quick Mart" grocery store
3. Select "Sion Circle" as delivery location
4. Choose "💰 Discounted Flexible" (+10-15 min)
5. Click "Place Order"

**Expected**:
- Status: "🔍 Searching..." for 4 seconds
- System looks for matching ride request
- If no match: Falls back to single task with full price
- If match: Discount applied (15% off)

---

### Test 3: Ride Booking (Instant)

**Steps**:
1. Go to User App → Ride tab
2. Select "Dadar Station" as pickup
3. Select "BKC Complex" as drop
4. Choose "⚡ Instant Ride"
5. Click "Book Ride"

**Expected**:
- Immediate assignment to nearest Rapido/hybrid rider
- Full price (₹80)
- No matching delay
- ETA: 12 minutes

---

### Test 4: Ride Booking (Flexible with Discount)

**Steps**:
1. Go to User App → Ride tab
2. Select "Mahim Junction" as pickup
3. Select "Sion Circle" as drop
4. Choose "💰 Flexi-Ride Saver" (+5-10 min)
5. Click "Book Ride"

**Expected**:
- Status: "🔍 Searching..." for 4 seconds
- System looks for matching delivery request
- If match found: 10% discount applied
- Shows matched request ID

---

### Test 5: Combined Order + Ride (High Overlap)

**Steps**:
1. Place flexible order: "Neighborhood Store A" → "Parel Office"
2. Wait 2 seconds
3. Place flexible ride: "Mahim Junction" → "BKC Complex"
4. Watch matching process

**Expected**:
- Both show "Searching..."
- After 4 seconds, DUAL MATCH appears
- Both discounted
- Same rider assigned to both
- Overlap ~75-80%
- Extra time: 3-5 minutes

---

### Test 6: Combined Order + Ride (Low Overlap)

**Steps**:
1. Place flexible order: "Quick Mart" → "Sion Circle"
2. Wait 2 seconds
3. Place flexible ride: "Chembur Colony" → "Vikhroli Park"
4. Watch matching process

**Expected**:
- Both show "Searching..."
- After 4 seconds, NO match (routes too distant)
- Both proceed as single tasks
- Different riders assigned
- No discounts applied

---

### Test 7: Driver Accept Flow

**Steps**:
1. Run Scenario A to create dual match
2. Go to Blinkit Driver App
3. Find the dual task card (yellow/green gradient)
4. Review task details
5. Click "✓ Accept" button

**Expected**:
- Card disappears from pending section
- Rider status changes to "⏱ On Task"
- Rider marker turns orange on map
- Tasks move to "Active Deliveries" section
- User requests remain in "matched" status
- Log entry: "✓ Rider [name] ACCEPTED dual task"

---

### Test 8: Driver Reject Flow

**Steps**:
1. Run Scenario A to create dual match
2. Go to Rapido Driver App
3. Find the dual task card
4. Click "✗ Reject" button

**Expected**:
- Card disappears immediately
- Requests reset to "Searching..."
- System re-attempts matching
- If no other match: Falls back to single tasks
- Rider remains "Available"
- Log entry: "✗ Rider [name] REJECTED dual task"

---

### Test 9: Multiple Simultaneous Requests

**Steps**:
1. Quickly place 3 orders (flexible) from different stores
2. Quickly place 2 rides (flexible) with different routes
3. Observe matching behavior

**Expected**:
- System evaluates all possible combinations
- Best matches assigned first
- Remaining requests get single-task assignment
- No conflicts or duplicate assignments
- All riders properly allocated

---

### Test 10: System Reset

**Steps**:
1. Create several requests (any scenario)
2. Let some match, some proceed
3. Click "🔄 Reset System" button

**Expected**:
- All requests cleared
- All riders return to "idle" status
- Logs show "System reset"
- Stats reset to 0
- All driver apps show empty state
- User app shows "No active requests"

---

## 📊 Verification Checklist

### UI/UX Checks

- [ ] All three phone UIs render correctly
- [ ] Phone notches and status bars visible
- [ ] Tabs switch smoothly in User App
- [ ] Forms validate input (no empty submissions)
- [ ] Buttons show hover effects
- [ ] Cards have proper shadows and borders
- [ ] Colors match theme (yellow/amber/teal)
- [ ] Text is readable on all backgrounds
- [ ] Scrolling works in all panels
- [ ] Responsive on different screen sizes

### Functional Checks

- [ ] Haversine distance calculation accurate
- [ ] Overlap percentage computed correctly
- [ ] 70% threshold enforced
- [ ] Discounts calculated properly (15% order, 10% ride)
- [ ] Incentives calculated (₹40 base + bonuses)
- [ ] Extra detour time computed
- [ ] Search window is 4 seconds
- [ ] Fallback to single task works
- [ ] Accept/reject actions work
- [ ] State updates propagate to all UIs

### Data Integrity Checks

- [ ] No duplicate rider assignments
- [ ] Request IDs are unique
- [ ] Matched pairs reference each other correctly
- [ ] Rider status consistent with assignments
- [ ] Prices never negative
- [ ] ETAs realistic (10-25 minutes)
- [ ] Coordinates within Mumbai bounds
- [ ] Logs have timestamps
- [ ] Export creates valid JSON

### Edge Cases

- [ ] Same pickup and drop location rejected
- [ ] Instant requests don't enter matching
- [ ] Flexible requests without match still work
- [ ] All riders busy → request waits
- [ ] Rejection with no alternatives handled
- [ ] Multiple rejections don't crash system
- [ ] Rapid clicking doesn't duplicate requests

---

## 🐛 Common Issues & Solutions

### Issue: No dual match when expected

**Check**:
- Both requests have "wantsDiscount" = true
- Routes actually overlap (use logs to see overlap %)
- Overlap is ≥70%
- Extra detour within flex buffer limits
- At least one rider is "idle"

**Solution**: Adjust coordinates in `sampleData.ts` or lower threshold in `matchingEngine.ts`

---

### Issue: Prices not updating

**Check**:
- Request status is "matched" (not just "searching")
- `finalPrice` field is set
- Component is reading from state correctly

**Solution**: Check React DevTools for state values

---

### Issue: Driver apps not showing tasks

**Check**:
- Rider type compatibility (Blinkit can't do rides, Rapido can't do deliveries, Hybrid can do both)
- Rider status is "idle" when match attempted
- `pendingMatches` Map contains rider ID

**Solution**: Verify rider types in `sampleData.ts`

---

### Issue: Map markers not appearing

**Check**:
- Coordinates are valid [lat, lon] format
- Coordinates within bounds (19.05-19.10, 72.87-72.93)
- SVG rendering correctly

**Solution**: Check browser console for errors

---

## 📈 Performance Benchmarks

Expected performance metrics:

- **Matching computation**: <10ms for 5 riders × 10 requests
- **State update propagation**: <50ms across all components
- **UI re-render**: <16ms (60fps)
- **Search window**: Exactly 4000ms
- **Log export**: <100ms for 100 entries

---

## 🎓 Learning Exercises

### Exercise 1: Modify Overlap Threshold
Change threshold to 60% and test Scenario B - should now match

### Exercise 2: Add New Location
Add a location in `sampleData.ts` and create custom scenario

### Exercise 3: Change Discount Rates
Modify discount percentages and verify calculations

### Exercise 4: Add Third Request Type
Extend system to handle "package delivery" as third type

### Exercise 5: Implement Persistence
Add localStorage to preserve state across page refreshes

---

## ✅ Final Acceptance Test

Run all 4 preset scenarios in sequence:
1. Scenario A → Should see dual match
2. Scenario B → Should see no match
3. Reset system
4. Scenario C → Should see rejection + reassignment
5. Reset system
6. Scenario D → Should see cancellation handling

If all work correctly, prototype is functioning as designed! 🎉
