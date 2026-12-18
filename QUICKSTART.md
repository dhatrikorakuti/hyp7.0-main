# ⚡ Quick Start Guide

Get the prototype running in 60 seconds!

## 🚀 Installation

```bash
# 1. Install dependencies (if not already done)
npm install

# 2. Start development server
npm run dev

# 3. Open browser
# Navigate to: http://localhost:3000
```

## 🎮 First Steps

Once the app loads, you'll see three phone UIs side-by-side:

### Left: **Blinkit Driver App** (Yellow)
- Shows delivery riders and their locations
- Displays incoming dual-task opportunities
- Riders can accept/reject combined tasks

### Center: **User App** (Teal)
- **Order Tab**: Place food/grocery orders
- **Ride Tab**: Book passenger rides
- Toggle between "Instant" and "Discounted Flexible"

### Right: **Rapido Driver App** (Amber)
- Shows ride drivers and their locations
- Displays incoming dual-task opportunities
- Riders can accept/reject combined tasks

## 🎯 Try This First

**Click "Scenario A" button** at the top of the page.

Watch what happens:
1. Two requests appear in User App (1 order + 1 ride)
2. Both show "🔍 Searching..." status
3. After 4 seconds, **DUAL MATCH** appears!
4. User sees discounted prices (green)
5. Both driver apps show dual-task cards
6. Click "✓ Accept" on any driver card
7. Watch the system update in real-time

## 💡 Key Features to Test

### ✅ Successful Match (Scenario A)
- Routes overlap ≥70%
- Both users chose "Flexible" option
- Discounts applied: 15% off orders, 10% off rides
- Rider gets ₹40-60 incentive

### ❌ No Match (Scenario B)
- Routes don't overlap enough (<70%)
- Falls back to separate single tasks
- No discounts applied
- Different riders assigned

### 🔄 Driver Rejection (Scenario C)
- Match found but driver rejects
- System re-attempts matching
- Falls back if no alternatives

### 🚫 User Cancellation (Scenario D)
- User cancels after match
- Remaining request gets reassigned
- No orphaned tasks

## 📊 Understanding the UI

### User App Status Badges
- **🔍 Searching...** (Yellow) - Looking for route overlap match
- **✓ DUAL MATCH** (Green) - Matched with another request, discount applied
- **Proceeding** (Blue) - Single task, no match found

### Driver App Status
- **✓ Available** (Green) - Rider is idle, ready for tasks
- **⏱ On Task** (Orange) - Rider is currently working

### Pricing Display
- ~~₹150~~ **₹127** - Strikethrough = original, Bold = discounted
- **(Save ₹23)** - Amount saved from discount

## 🎨 Manual Testing

### Place a Flexible Order
1. Go to User App → **Order** tab
2. Select "Tasty Bites" restaurant
3. Select "Parel Office" delivery location
4. Choose **"💰 Discounted Flexible"**
5. Click "Place Order"
6. Watch for matching...

### Book a Flexible Ride
1. Go to User App → **Ride** tab
2. Select "Mahim Junction" pickup
3. Select "BKC Complex" drop
4. Choose **"💰 Flexi-Ride Saver"**
5. Click "Book Ride"
6. If you placed an order earlier, they might match!

## 🔍 View System Logs

Click **"📋 Show Logs"** button to see:
- When requests are created
- Matching attempts and results
- Overlap percentages calculated
- Driver accept/reject actions
- All system events with timestamps

Click **"💾 Export Logs"** to download JSON file with complete data.

## 🔄 Reset Everything

Click **"🔄 Reset System"** to:
- Clear all requests
- Reset all riders to idle
- Clear logs (except reset message)
- Start fresh

## 📱 What Makes This Special?

### Real Route Overlap Calculation
- Uses **Haversine formula** for accurate distances
- Evaluates **3 different route sequences**
- Finds optimal combination automatically
- Calculates extra detour time precisely

### Smart Matching Logic
- Only matches if overlap ≥70%
- Respects user's flexible time windows
- Ensures both users opted for discount
- Falls back gracefully if no match

### Live Updates
- All three UIs sync in real-time
- State changes propagate instantly
- No page refresh needed
- Smooth transitions

## 🐛 Troubleshooting

### Port 3000 already in use?
```bash
# Kill existing process or use different port
npm run dev -- -p 3001
# Then open: http://localhost:3001
```

### Build errors?
```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
npm run dev
```

### TypeScript errors?
- Check that all files are in correct locations
- Verify `tsconfig.json` exists
- Run `npm install` again

## 📚 Next Steps

1. ✅ Run all 4 preset scenarios
2. ✅ Try manual order + ride combinations
3. ✅ Test driver accept/reject flows
4. ✅ Export and review logs
5. ✅ Read full README.md for details
6. ✅ Check TESTING_GUIDE.md for comprehensive tests

## 🎓 Understanding the Code

### Key Files to Explore

**`lib/matchingEngine.ts`**
- Haversine distance calculation
- Route overlap computation
- Matching eligibility logic

**`lib/AppStateContext.tsx`**
- Global state management
- Auto-matching logic (4-second window)
- Action dispatchers

**`lib/sampleData.ts`**
- Mumbai coordinates (19.05-19.10 lat, 72.87-72.93 lon)
- Sample riders, stores, restaurants
- Preset scenario configurations

**`pages/index.tsx`**
- Main demo page layout
- Scenario control buttons
- Three-phone UI arrangement

## 💬 Tips for Demo/Presentation

1. **Start with Scenario A** - Shows the "happy path" with successful match
2. **Show the logs** - Demonstrates transparency and real calculations
3. **Let someone reject** - Shows robustness and fallback handling
4. **Try manual combo** - Proves it's not just canned scenarios
5. **Export logs** - Show data portability and debugging capability

## 🎉 You're Ready!

The prototype is fully functional and ready to demonstrate the unified delivery ecosystem concept. Have fun exploring! 🚀

---

**Need Help?** Check README.md for detailed documentation or TESTING_GUIDE.md for comprehensive test procedures.
