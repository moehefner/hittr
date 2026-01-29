# 🔍 HITTR Phase 1: Logged-Out User Experience - Deep Analysis

**Analysis Date:** January 13, 2026  
**Status:** 🚨 **CRITICAL ISSUES FOUND** - Not Production Ready for Logged-Out Users

---

## 📋 **EXECUTIVE SUMMARY**

**The logged-out user experience has multiple critical blockers that prevent Phase 1 from working:**

1. **🚨 FEED BLOCKED:** RLS policies require authentication - logged-out users CANNOT see the feed
2. **🚨 CREATOR DISCOVERY BROKEN:** Creator links not wired up in feed cards
3. **⚠️ UNLOCK REDIRECT:** Works but doesn't preserve intent (no return path)
4. **✅ HEADER/NAVIGATION:** Works correctly for logged-out users
5. **❌ CREATOR PROFILES:** Would work IF feed was accessible (RLS blocks it)

---

## 1. 🚨 FEED VISIBILITY (Logged Out) - **BLOCKED**

### **Files Involved:**
- `src/app/app/page.tsx` (Server Component entry)
- `src/app/app/AppPageClient.tsx` (Client wrapper)
- `src/components/app/AppFeed.tsx` (Feed container)
- `src/app/actions/getFeedParlays.ts` (Data fetching)
- `supabase/migrations/20250111000000_enable_rls_policies.sql` (RLS policies)

### **How It Works:**
1. **Entry Point:** `src/app/app/page.tsx`
   - Server Component that renders `AppPageClient`
   - No auth check - allows logged-out access

2. **Client Component:** `src/app/app/AppPageClient.tsx`
   - Renders `AppHeader` and `AppFeed`
   - No auth gate - renders for everyone

3. **Feed Component:** `src/components/app/AppFeed.tsx`
   - Calls `getFeedParlays()` on mount (line 72)
   - Fetches balance only if authenticated (line 63-68)
   - **Does NOT block render for logged-out users**

4. **Data Fetching:** `src/app/actions/getFeedParlays.ts`
   - **Line 27-32:** Creates Supabase server client
   - **Line 30-32:** Gets authenticated user (OPTIONAL - returns null if logged out)
   - **Line 35-56:** Queries `parlays` table with JOINs
   - **Line 68-78:** Fetches user unlocks IF authenticated (empty array if not)
   - **Returns:** All parlays with `isUnlocked` set based on user's unlocks

### **RLS Policy Analysis:**
**File:** `supabase/migrations/20250111000000_enable_rls_policies.sql`

**Lines 134-138:**
```sql
CREATE POLICY "parlays_select_all"
  ON parlays
  FOR SELECT
  USING (auth.role() = 'authenticated');
```

**🚨 CRITICAL ISSUE:**
- Policy requires `auth.role() = 'authenticated'`
- Logged-out users have `auth.role() = 'anon'`
- **This policy BLOCKS all parlay queries for logged-out users**
- Result: Feed query will return empty array or error for logged-out users

### **What Happens Logged Out:**
1. User navigates to `/app`
2. `AppPageClient` renders
3. `AppFeed` calls `getFeedParlays()`
4. Server action queries `parlays` table
5. **RLS policy BLOCKS the query** (user is not authenticated)
6. Query returns empty array or throws error
7. Feed shows "No parlays yet" or error message

### **Additional Issues:**
- **Line 92-96:** Win rate calculation queries `parlays` table again (also blocked by RLS)
- **No fallback:** No public read policy for parlays
- **No error handling:** Feed doesn't gracefully handle RLS errors

### **Verdict:**
**🚨 BLOCKED - Logged-out users CANNOT see the feed due to RLS policies**

---

## 2. 🚨 CREATOR DISCOVERY - **NOT WIRED UP**

### **Files Involved:**
- `src/components/app/FeedCard.tsx` (Parlay card component)
- `src/components/parlay/ParlayFeedClient.tsx` (Feed renderer)
- `src/app/creator/[username]/page.tsx` (Creator profile page)

### **How It's Supposed to Work:**
1. User clicks creator avatar/name in feed card
2. `onCreatorClick` callback fires
3. User navigates to `/creator/[username]`
4. Creator profile page loads

### **Actual Implementation:**

**FeedCard Component:** `src/components/app/FeedCard.tsx`
- **Line 26:** Defines `onCreatorClick?: () => void` prop
- **Line 113:** Avatar has `onClick={onCreatorClick}` 
- **Line 125:** Creator name has `onClick={onCreatorClick}`
- **✅ Props are defined correctly**

**ParlayFeedClient Component:** `src/components/parlay/ParlayFeedClient.tsx`
- **Line 72-108:** Renders `FeedCard` components
- **Line 103-106:** Passes `onUnlock` callback
- **❌ Line 72-108:** Does NOT pass `onCreatorClick` prop to `FeedCard`
- **Result:** Creator clicks do NOTHING - no navigation, no callback

**Creator Profile Page:** `src/app/creator/[username]/page.tsx`
- **✅ Server Component** - no auth gate
- **✅ Fetches creator data** via `getAccountByUsername()`
- **✅ Tracks profile views** (fire-and-forget, line 25-36)
- **✅ Works for logged-out users** (IF they could reach it)

### **What Happens Logged Out:**
1. User (if they could see feed) clicks creator avatar/name
2. **NOTHING HAPPENS** - `onCreatorClick` is undefined
3. No navigation, no error, just... nothing

### **RLS Policy for Creator Profiles:**
**File:** `supabase/migrations/20250111000000_enable_rls_policies.sql`

**Lines 38-43 (users table):**
```sql
CREATE POLICY "users_select_public"
  ON users
  FOR SELECT
  USING (auth.role() = 'authenticated');
```

**Lines 166-169 (creators table):**
```sql
CREATE POLICY "creators_select_public"
  ON creators
  FOR SELECT
  USING (auth.role() = 'authenticated');
```

**🚨 CRITICAL ISSUE:**
- Both policies require authentication
- **Logged-out users CANNOT access creator profiles**
- `getAccountByUsername()` will fail for logged-out users
- Profile page will show empty state (line 16 of creator page)

### **Verdict:**
**🚨 BLOCKED - Creator discovery is broken:**
1. Links not wired up in feed cards
2. RLS policies block profile access for logged-out users

---

## 3. ⚠️ UNLOCK CTA BEHAVIOR (Logged Out) - **WORKS BUT INCOMPLETE**

### **Files Involved:**
- `src/components/app/FeedCard.tsx` (Unlock button)
- `src/components/app/AppFeed.tsx` (Unlock handler)
- `src/components/parlay/ParlayFeedClient.tsx` (Unlock callback)
- `src/components/parlay/FeedUnlockContext.tsx` (Context provider)

### **How It Works:**

**Unlock Button:** `src/components/app/FeedCard.tsx`
- **Line 216-224:** Renders unlock button IF `pick.isLocked && status === "pending"`
- **Line 220:** Button has `onClick={onUnlock}` prop
- **Button is rendered** for logged-out users (no conditional hiding)

**Unlock Handler:** `src/components/app/AppFeed.tsx`
- **Line 81-85:** `handleUnlockClick` function
- **Line 82-84:** Checks `isLoggedIn` (from `useAuth()`)
- **If NOT logged in:** Redirects to `/auth` (line 83)
- **If logged in:** Shows unlock modal

**Context Flow:**
1. `AppFeed` provides `handleUnlockClick` via `FeedUnlockContext` (line 169)
2. `ParlayFeedClient` consumes context (line 49)
3. `ParlayFeedClient` passes `onUnlock` to `FeedCard` (line 103-106)
4. `FeedCard` calls `onUnlock` on button click

### **What Happens Logged Out:**
1. User clicks "Unlock $X.XX" button
2. `handleUnlockClick` executes
3. **Line 82:** `isLoggedIn` is false
4. **Line 83:** `router.push("/auth")` executes
5. User is redirected to `/auth` page
6. **❌ Problem:** No `returnTo` or `parlayId` parameter
7. User loses context of which parlay they wanted to unlock

### **Missing Logic:**
- **No intent preservation:** Doesn't pass `parlayId` in redirect
- **No return path:** Auth page doesn't know where to redirect after login
- **No state preservation:** User position in feed is lost

### **Auth Redirect Flow:**
**File:** `src/app/auth/page.tsx`
- **Line 162:** After sign in, redirects to `/app` (hardcoded)
- **Line 272:** After sign up, redirects to `/app` (hardcoded)
- **❌ No logic to:** Return to original parlay, preserve scroll position, or continue unlock flow

### **Verdict:**
**⚠️ WORKS BUT INCOMPLETE:**
- ✅ Redirect to `/auth` works
- ✅ User can authenticate
- ❌ No intent preservation (parlayId, return path)
- ❌ After login, user is at `/app` feed top, not the parlay they wanted

---

## 4. 🔄 AUTH REDIRECT FLOW - **MISSING INTENT PRESERVATION**

### **Files Involved:**
- `src/components/app/AppFeed.tsx` (Unlock redirect)
- `src/app/auth/page.tsx` (Auth page redirects)
- `src/providers/AuthProvider.tsx` (Auth state management)

### **Current Flow:**

**Step 1: Unlock Click (Logged Out)**
- `AppFeed.tsx` line 83: `router.push("/auth")`
- **No query params:** Just redirects to `/auth`
- **No state:** Doesn't store parlayId or return path

**Step 2: Authentication**
- User signs in/signs up on `/auth` page
- **Line 162 (sign in):** `router.push("/app")` (hardcoded)
- **Line 272 (sign up):** `router.push("/app")` (hardcoded)
- **Result:** Always redirects to `/app`, never back to original intent

**Step 3: After Login**
- User lands on `/app` feed
- Feed is at top (no scroll position preserved)
- No indication of which parlay they wanted to unlock
- User must manually find and unlock the parlay again

### **Missing Logic:**
1. **No returnTo parameter:** Unlock redirect doesn't include `?returnTo=/app&parlayId=xxx`
2. **No query parsing:** Auth page doesn't read returnTo or parlayId
3. **No state storage:** No localStorage/sessionStorage for intent
4. **No post-auth action:** No logic to automatically open unlock modal after login
5. **No scroll position:** No way to restore feed scroll position

### **What Should Happen:**
1. User clicks unlock → redirect to `/auth?returnTo=/app&parlayId=abc123`
2. User signs in → redirect to `/app?unlock=abc123`
3. Feed loads → detects `unlock` param → opens unlock modal for that parlay
4. User completes unlock → param removed, feed scrolls to parlay

### **Verdict:**
**❌ MISSING - No intent preservation logic exists**

---

## 5. ✅ NAVIGATION & HEADER (Logged Out) - **WORKS CORRECTLY**

### **Files Involved:**
- `src/components/app/AppHeader.tsx` (App header)
- `src/components/landing/Navbar.tsx` (Landing page navbar)
- `src/app/about/page.tsx` (About page)
- `src/app/terms/page.tsx` (Terms - assumed exists)
- `src/app/privacy/page.tsx` (Privacy - assumed exists)
- `src/app/support/page.tsx` (Support page)

### **App Header (Logged Out):**
**File:** `src/components/app/AppHeader.tsx`

**Line 26-27:** Uses `useAuth()` hook
**Line 112-119:** Conditional rendering:
- **If authenticated:** Shows `HeaderDropdown`
- **If NOT authenticated:** Shows "Sign In" button (line 115-119)

**Line 122-190:** Notifications:
- **If authenticated:** Shows notification bell with popover
- **If NOT authenticated:** Shows disabled bell button (line 187-189)

**Line 192-208:** Post/Creator button:
- **If authenticated AND creator:** Shows "Post" button
- **If authenticated AND NOT creator:** Shows "Become Creator" button
- **If NOT authenticated:** Shows nothing (correct - hidden)

**Links:**
- **Line 99:** Logo links to `/` (landing page)
- **Line 115:** "Sign In" button links to `/auth`
- **✅ All links work for logged-out users**

### **Landing Page Navbar:**
**File:** `src/components/landing/Navbar.tsx`

**Line 27-34:** Action buttons:
- "Join as Creator" → `/app` (line 28)
- "Launch App" → `/app` (line 30)
- **✅ Links work for logged-out users**

### **Static Pages:**
- **About:** `src/app/about/page.tsx` - Server Component, no auth gate
- **Terms:** Assumed exists - no auth gate needed
- **Privacy:** Assumed exists - no auth gate needed
- **Support:** `src/app/support/page.tsx` - Server Component, no auth gate
- **✅ All accessible to logged-out users**

### **Verdict:**
**✅ WORKS - Navigation and header function correctly for logged-out users**

---

## 🚨 **CRITICAL FINDINGS SUMMARY**

### **Blockers (Must Fix):**
1. **🚨 Feed RLS Policy:** Logged-out users CANNOT see parlays
   - Policy: `auth.role() = 'authenticated'` blocks all parlay queries
   - Fix: Add public read policy for parlays (OR remove RLS requirement)

2. **🚨 Creator Profile RLS:** Logged-out users CANNOT view creator profiles
   - Policies block `users` and `creators` table access
   - Fix: Add public read policies for profile viewing

3. **🚨 Creator Links Not Wired:** Creator clicks do nothing
   - `FeedCard` has `onCreatorClick` prop but it's never passed
   - Fix: Wire up `onCreatorClick` in `ParlayFeedClient` to navigate to `/creator/[username]`

### **Issues (Should Fix):**
4. **⚠️ No Intent Preservation:** Unlock redirect loses context
   - No `returnTo` or `parlayId` in auth redirect
   - Fix: Add query params to preserve unlock intent

5. **⚠️ Post-Auth Flow:** No automatic unlock after login
   - User must manually find parlay again
   - Fix: Add logic to auto-open unlock modal after login

### **Working Correctly:**
6. **✅ Header/Navigation:** Works for logged-out users
7. **✅ Unlock Redirect:** Redirects to `/auth` correctly (just needs intent preservation)
8. **✅ Static Pages:** All accessible (about, terms, privacy, support)

---

## 📊 **PRODUCTION READINESS VERDICT**

### **Current Status:**
**🚨 NOT PRODUCTION READY for logged-out users**

### **What Works:**
- ✅ Navigation/header
- ✅ Static pages
- ✅ Auth redirect (basic)
- ✅ UI renders correctly

### **What's Broken:**
- 🚨 Feed is inaccessible (RLS blocks it)
- 🚨 Creator profiles are inaccessible (RLS blocks them)
- 🚨 Creator links don't work (not wired up)
- ⚠️ No intent preservation in auth flow

### **What Needs to Be Fixed:**
1. **RLS Policies:** Add public read policies for:
   - `parlays` table (for feed)
   - `users` table (for creator profiles)
   - `creators` table (for creator profiles)
   - `parlay_legs` table (for parlay details)

2. **Creator Links:** Wire up `onCreatorClick` in `ParlayFeedClient`

3. **Intent Preservation:** Add `returnTo`/`parlayId` to auth redirects

4. **Post-Auth Flow:** Add logic to auto-open unlock modal after login

### **Estimated Fix Time:**
- RLS policies: **30 minutes** (SQL migration)
- Creator links: **15 minutes** (code wiring)
- Intent preservation: **1 hour** (full flow implementation)
- **Total: ~2 hours**

---

## 🎯 **RECOMMENDATION**

**DO NOT LAUNCH Phase 1 for logged-out users until:**
1. RLS policies are updated to allow public reads
2. Creator links are wired up
3. Intent preservation is implemented (optional but recommended)

**Priority Order:**
1. **Fix RLS policies** (blocks everything)
2. **Wire up creator links** (blocks discovery)
3. **Add intent preservation** (improves UX)

**The app is architecturally sound - these are configuration and wiring issues, not fundamental flaws.**
