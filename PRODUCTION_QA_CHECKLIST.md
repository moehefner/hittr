# HITTR PRODUCTION QA CHECKLIST

**Last Updated:** 2026-01-20  
**Version:** 1.0  
**Purpose:** Comprehensive manual testing checklist for production launch

---

## 1. AUTHENTICATION

### Signup Flow
- [ ] **Email/Password Signup**
  - [ ] Valid email format accepted
  - [ ] Invalid email format rejected with clear error
  - [ ] Password requirements enforced (if any)
  - [ ] Username normalization (uppercase) works correctly
  - [ ] Duplicate username/email handled gracefully
  - [ ] Referral code from URL (`?ref=CODE`) is captured and processed
  - [ ] Email confirmation required state displays correctly
  - [ ] "Check your email" UI shows after signup
  - [ ] Email confirmation link works
  - [ ] Expired confirmation link handled
  - [ ] Already confirmed email redirects properly

- [ ] **OAuth Signup (Google)**
  - [ ] Google OAuth redirect works
  - [ ] User data properly captured
  - [ ] Redirect after OAuth success
  - [ ] Error handling for OAuth failures

- [ ] **OAuth Signup (Discord)**
  - [ ] Discord OAuth redirect works
  - [ ] User data properly captured
  - [ ] Redirect after OAuth success
  - [ ] Error handling for OAuth failures

### Login Flow
- [ ] **Email/Password Login**
  - [ ] Valid credentials log in successfully
  - [ ] Invalid credentials show error (no alert())
  - [ ] Username login works (looks up email from username)
  - [ ] Case-insensitive username lookup
  - [ ] Session persists across page refreshes
  - [ ] Redirect to `/app` after login
  - [ ] Redirect with `?unlock=PARLAY_ID` works correctly
  - [ ] Redirect with `?returnTo=/path` works correctly

- [ ] **OAuth Login**
  - [ ] Google OAuth login works for existing users
  - [ ] Discord OAuth login works for existing users
  - [ ] OAuth login creates account if user doesn't exist

### Email Confirmation
- [ ] **Email States**
  - [ ] "Check your email" state displays correctly
  - [ ] Email address shown in confirmation message
  - [ ] "Back to Sign Up" button resets form
  - [ ] Confirmation link activates account
  - [ ] Expired link shows appropriate error
  - [ ] Already confirmed account redirects to app

### Error Handling
- [ ] **Error States**
  - [ ] All errors display inline (no alert() calls)
  - [ ] Error messages are user-friendly
  - [ ] Network errors handled gracefully
  - [ ] Form validation errors clear and actionable

### Session Management
- [ ] **Session Persistence**
  - [ ] User stays logged in after page refresh
  - [ ] User stays logged in after browser close/reopen
  - [ ] Session expires appropriately
  - [ ] Expired session redirects to `/auth`

### Logout
- [ ] **Logout Flow**
  - [ ] Logout button in header dropdown works
  - [ ] Logout button in settings works
  - [ ] User redirected to `/auth` after logout
  - [ ] Session cleared completely
  - [ ] Protected routes inaccessible after logout

---

## 2. PROFILE MANAGEMENT

### Username
- [ ] **Username Display**
  - [ ] Username displays correctly on account page
  - [ ] Username displays correctly in header
  - [ ] Username displays correctly on creator profiles
  - [ ] Username case handling (stored uppercase, displayed as-is)

### Bio Management
- [ ] **Bio Functionality**
  - [ ] Bio displays on account page (if set)
  - [ ] Bio displays on creator profile (if set)
  - [ ] "Add bio..." prompt shows when bio is empty
  - [ ] Bio edit modal opens correctly
  - [ ] Bio saves successfully
  - [ ] Bio updates immediately after save
  - [ ] Empty bio handled gracefully
  - [ ] Long bio displays correctly (no overflow)
  - [ ] Bio persists after page refresh

### Avatar Upload
- [ ] **Avatar Functionality**
  - [ ] Avatar upload button visible on account page
  - [ ] File picker opens on click
  - [ ] Image file types accepted
  - [ ] Non-image files rejected
  - [ ] Avatar uploads successfully
  - [ ] Avatar displays immediately after upload
  - [ ] Page refreshes after upload (window.location.reload)
  - [ ] Avatar displays on account page
  - [ ] Avatar displays on creator profile
  - [ ] Avatar displays in header dropdown
  - [ ] Avatar displays in feed cards
  - [ ] Fallback initials show when avatar missing
  - [ ] Avatar URL persists in database
  - [ ] Avatar accessible via public URL

### Profile Visibility
- [ ] **Public Profile**
  - [ ] Creator profile accessible at `/creator/[username]`
  - [ ] Profile visible to non-authenticated users
  - [ ] Profile visible to authenticated users
  - [ ] Profile visible to other creators

### Permissions
- [ ] **Access Control**
  - [ ] Users can only edit their own profile
  - [ ] Users cannot access other users' account pages
  - [ ] Bio/avatar edit only available on own account

---

## 3. SEARCH

### Search Input
- [ ] **Input Behavior**
  - [ ] Search input visible in header (desktop)
  - [ ] Search input visible in mobile header
  - [ ] Placeholder text: "SEARCH CREATORS...."
  - [ ] Input accepts text
  - [ ] Input clears correctly
  - [ ] Focus state works (border color change)

### Search Logic
- [ ] **Search Functionality**
  - [ ] Search requires minimum 2 characters
  - [ ] Search debounced (300ms delay)
  - [ ] Loading spinner shows during search
  - [ ] Search queries server action (not client Supabase)
  - [ ] Case-insensitive search works
  - [ ] Partial matches work
  - [ ] Exact matches appear first
  - [ ] "Starts with" matches appear before "contains"
  - [ ] Results limited to 10 creators
  - [ ] Only creators with active subscriptions appear

### Search Results
- [ ] **Results Display**
  - [ ] Dropdown appears below search input
  - [ ] Results show avatar (or initials)
  - [ ] Results show username
  - [ ] Verified badge shows for verified creators
  - [ ] Results styled correctly (dark theme)
  - [ ] Hover states work
  - [ ] Click on result navigates to `/creator/[username]`
  - [ ] Dropdown closes after navigation
  - [ ] Dropdown closes on outside click
  - [ ] Search query clears after navigation

### Empty States
- [ ] **No Results**
  - [ ] "No creators found" shows when no matches
  - [ ] Empty state only shows when query >= 2 chars
  - [ ] Empty state styled correctly

### Edge Cases
- [ ] **Edge Cases**
  - [ ] Search with 1 character shows no results
  - [ ] Search with special characters handled
  - [ ] Search with spaces handled
  - [ ] Rapid typing doesn't cause errors
  - [ ] Search works when not authenticated
  - [ ] Search performance acceptable (< 500ms)

---

## 4. FEED

### Feed Loading
- [ ] **Initial Load**
  - [ ] Feed loads on `/app` page
  - [ ] Loading state shows during fetch
  - [ ] Empty state shows when no parlays
  - [ ] Error state handled gracefully
  - [ ] Feed refreshes after mutations (like, unlock)

### Feed Tabs
- [ ] **Tab Functionality**
  - [ ] "Trending" tab active by default
  - [ ] "Top Free" tab filters to free parlays only
  - [ ] "Top Creators" tab works (if implemented)
  - [ ] Tab switching updates feed content
  - [ ] Tab switching is smooth (no flicker)
  - [ ] Active tab indicator shows correctly

### Sport Filtering
- [ ] **Sport Filter**
  - [ ] "All" shows all sports
  - [ ] Individual sport filters work (NBA, NFL, etc.)
  - [ ] Sport filter persists when switching tabs
  - [ ] Sport filter clears appropriately
  - [ ] Filtered results are correct

### Feed Content
- [ ] **Parlay Display**
  - [ ] Parlay cards render correctly
  - [ ] Creator info displays (name, avatar, verified badge)
  - [ ] Caption displays (if present)
  - [ ] Sport logo displays correctly
  - [ ] Team logos display correctly (if available)
  - [ ] Odds display correctly (American format)
  - [ ] Combined odds calculated correctly
  - [ ] Win rate displays correctly
  - [ ] Like count displays correctly
  - [ ] Unlock count ("tails") displays correctly
  - [ ] Locked parlays show lock icon
  - [ ] Unlocked parlays show content
  - [ ] Free parlays show "Free"
  - [ ] Paid parlays show price

### Parlay States
- [ ] **Status Display**
  - [ ] Pending parlays show correctly
  - [ ] Won parlays show green/win styling
  - [ ] Lost parlays show red/loss styling
  - [ ] Void parlays handled correctly
  - [ ] Settled parlays show all picks (unlocked)

### Engagement
- [ ] **Likes**
  - [ ] Like button works
  - [ ] Like count updates optimistically
  - [ ] Like persists after page refresh
  - [ ] Unlike works correctly
  - [ ] Like animation plays
  - [ ] Cannot like own parlay (if restriction exists)

- [ ] **Share**
  - [ ] Share button opens modal
  - [ ] Share URL is correct: `/parlay/[id]`
  - [ ] Share URL copies to clipboard
  - [ ] Share modal closes correctly

- [ ] **Creator Click**
  - [ ] Clicking creator navigates to profile
  - [ ] Creator modal works (if implemented)

### Edge Cases
- [ ] **Edge Cases**
  - [ ] Feed with 0 parlays shows empty state
  - [ ] Feed with 1 parlay displays correctly
  - [ ] Feed with 100+ parlays loads efficiently
  - [ ] Very long captions handled (truncation)
  - [ ] Missing creator data handled gracefully
  - [ ] Missing sport/team logos handled gracefully
  - [ ] Network error during feed load handled

---

## 5. PARLAYS

### Free Parlay Posting
- [ ] **Posting Flow**
  - [ ] Creator can access `/post` page
  - [ ] Non-creator redirected (if restriction exists)
  - [ ] Sport selection works
  - [ ] Game selection works
  - [ ] Market selection works
  - [ ] Pick selection works
  - [ ] Multiple picks can be added
  - [ ] Picks can be removed
  - [ ] Combined odds calculated correctly
  - [ ] Caption can be added
  - [ ] Price set to $0.00 for free parlay
  - [ ] Free parlay posts successfully
  - [ ] Free parlay appears in feed immediately
  - [ ] Free parlay shows on creator profile
  - [ ] Free parlay unlocks immediately for all users

### Paid Parlay Posting
- [ ] **Eligibility Check**
  - [ ] Paid post eligibility status shows on account page
  - [ ] "Paid post available" shows when eligible
  - [ ] "Next paid post in Xh Ym" shows when in cooldown
  - [ ] Cooldown calculation is correct (24 hours)
  - [ ] Eligibility based on last paid post date
  - [ ] First paid post always allowed

- [ ] **Posting Flow**
  - [ ] Price input accepts decimal values
  - [ ] Price input disabled when not eligible
  - [ ] Minimum price enforced (if any)
  - [ ] Maximum price enforced (if any)
  - [ ] Paid parlay posts successfully
  - [ ] Paid parlay appears in feed
  - [ ] Paid parlay is locked
  - [ ] Paid parlay shows correct price
  - [ ] Cooldown timer starts after posting

### Parlay Unlocking
- [ ] **Unlock Flow**
  - [ ] Free parlay unlocks immediately (no payment)
  - [ ] Paid parlay requires balance check
  - [ ] Unlock button shows for locked parlays
  - [ ] Unlock modal opens correctly
  - [ ] Unlock confirms price and parlay details
  - [ ] Insufficient balance prevents unlock
  - [ ] Balance deducted correctly
  - [ ] Unlock recorded in database
  - [ ] Unlock count increments
  - [ ] Creator earnings calculated correctly
  - [ ] Platform rake calculated correctly
  - [ ] Unlocked parlay shows all picks
  - [ ] Cannot unlock own parlay
  - [ ] Cannot unlock already unlocked parlay
  - [ ] Cannot unlock settled parlay

### Parlay Settlement
- [ ] **Settlement (Cron Job)**
  - [ ] Cron endpoint accessible: `/api/cron/settle-parlays`
  - [ ] Cron secret authentication works
  - [ ] Settlement job runs correctly
  - [ ] Won parlays marked as "won"
  - [ ] Lost parlays marked as "lost"
  - [ ] Win rate recalculated after settlement
  - [ ] Settlement doesn't run for pending parlays
  - [ ] Settlement handles edge cases (void, push)

### Edge Cases
- [ ] **Edge Cases**
  - [ ] Parlay with 0 legs (should be prevented)
  - [ ] Parlay with 10+ legs (if allowed)
  - [ ] Very long caption handled
  - [ ] Missing odds handled
  - [ ] Invalid odds format handled
  - [ ] Parlay posted then immediately deleted
  - [ ] Concurrent unlock attempts
  - [ ] Unlock during settlement

---

## 6. WALLET & PAYMENTS

### Balance Display
- [ ] **Balance Accuracy**
  - [ ] Balance shows in header dropdown
  - [ ] Balance shows on account page
  - [ ] Balance is server-authoritative (never client-computed)
  - [ ] Balance persists across page refreshes
  - [ ] Balance updates after deposit
  - [ ] Balance updates after unlock
  - [ ] Balance updates after withdrawal (creators)
  - [ ] Balance never shows negative
  - [ ] Balance format: $X.XX (2 decimal places)
  - [ ] Balance shows $0.00 when zero

### Deposits
- [ ] **Deposit Flow**
  - [ ] "Add Balance" button opens modal
  - [ ] Deposit modal shows current balance
  - [ ] Minimum deposit enforced ($10)
  - [ ] Stripe checkout session created
  - [ ] Redirect to Stripe checkout works
  - [ ] Successful payment redirects to `/app?deposit=success`
  - [ ] Canceled payment redirects to `/app?deposit=cancel`
  - [ ] Webhook processes deposit correctly
  - [ ] Balance updates after successful deposit
  - [ ] Wallet transaction recorded
  - [ ] Deposit appears in wallet history

### Creator Earnings
- [ ] **Earnings Calculation**
  - [ ] Earnings calculated on unlock
  - [ ] Platform rake deducted correctly
  - [ ] Earnings held for 72 hours
  - [ ] Available balance shows after hold period
  - [ ] Pending balance shows during hold
  - [ ] Earnings accumulate correctly
  - [ ] Earnings persist after page refresh

### Withdrawals (Creators)
- [ ] **Withdrawal Flow**
  - [ ] Withdrawal button visible (if implemented)
  - [ ] Minimum withdrawal enforced (if any)
  - [ ] Withdrawal cooldown enforced (48 hours)
  - [ ] Cooldown status shows correctly
  - [ ] Withdrawal creates Stripe transfer
  - [ ] Webhook processes transfer.paid event
  - [ ] Withdrawal status updates to "paid"
  - [ ] Notification sent on withdrawal completion
  - [ ] Available balance decreases after withdrawal
  - [ ] Withdrawal appears in wallet history

### Wallet History
- [ ] **Transaction History**
  - [ ] Deposits show in history
  - [ ] Unlocks show in history (as negative)
  - [ ] Creator earnings show in history
  - [ ] Withdrawals show in history
  - [ ] Transactions sorted by date (newest first)
  - [ ] Transaction amounts correct
  - [ ] Transaction timestamps correct
  - [ ] Empty state shows when no transactions

### Edge Cases
- [ ] **Edge Cases**
  - [ ] Negative balance prevented
  - [ ] Concurrent deposit/unlock handled
  - [ ] Deposit during unlock handled
  - [ ] Very large amounts handled
  - [ ] Very small amounts handled ($0.01)
  - [ ] Multiple rapid deposits handled
  - [ ] Failed payment handled gracefully

---

## 7. STRIPE INTEGRATION

### Checkout Sessions
- [ ] **Deposit Checkout**
  - [ ] Checkout session created with correct amount
  - [ ] Metadata includes user_id
  - [ ] Success URL correct
  - [ ] Cancel URL correct
  - [ ] Session expires appropriately

- [ ] **Creator Subscription Checkout**
  - [ ] Checkout session created
  - [ ] Correct price ID used
  - [ ] Metadata includes user_id and type
  - [ ] Success URL redirects to onboarding
  - [ ] Cancel URL redirects to account

### Webhook Handling
- [ ] **Webhook Security**
  - [ ] Signature verification works
  - [ ] Invalid signature rejected
  - [ ] Missing signature rejected
  - [ ] Unauthorized requests rejected

- [ ] **Event Processing**
  - [ ] `checkout.session.completed` processed
  - [ ] `customer.subscription.created` processed
  - [ ] `customer.subscription.updated` processed
  - [ ] `customer.subscription.deleted` processed
  - [ ] `payment_intent.succeeded` processed
  - [ ] `transfer.paid` processed
  - [ ] Unknown events ignored gracefully

- [ ] **Idempotency**
  - [ ] Duplicate events handled (no double-processing)
  - [ ] Same event ID processed once
  - [ ] Retry-safe operations

- [ ] **Error Handling**
  - [ ] Webhook errors logged
  - [ ] Failed webhooks don't crash system
  - [ ] Partial failures handled gracefully

### Subscription Management
- [ ] **Creator Subscriptions**
  - [ ] Subscription activates creator status
  - [ ] `has_active_subscription` set correctly
  - [ ] Creator record created/updated
  - [ ] Subscription cancellation handled
  - [ ] Subscription renewal handled
  - [ ] Expired subscription deactivates creator

### Edge Cases
- [ ] **Edge Cases**
  - [ ] Webhook received before user creation
  - [ ] Webhook received for non-existent user
  - [ ] Multiple webhooks for same event
  - [ ] Out-of-order webhook delivery
  - [ ] Webhook timeout handled

---

## 8. NOTIFICATIONS

### Notification Types
- [ ] **Follow Notifications**
  - [ ] Notification created when user follows creator
  - [ ] Notification title: "New Follower"
  - [ ] Notification body includes follower username
  - [ ] Notification sent to creator (not follower)
  - [ ] Notification appears in dropdown

- [ ] **Unlock Notifications**
  - [ ] Notification created when parlay unlocked (if implemented)
  - [ ] Notification sent to creator
  - [ ] Notification includes parlay details

- [ ] **Withdrawal Notifications**
  - [ ] Notification created when withdrawal completes
  - [ ] Notification title: "Withdrawal Completed"
  - [ ] Notification body includes amount
  - [ ] Notification sent to creator

### Notification UI
- [ ] **Dropdown Display**
  - [ ] Bell icon shows unread count badge
  - [ ] Dropdown opens on click
  - [ ] Last 10 notifications shown
  - [ ] Notifications sorted by date (newest first)
  - [ ] Unread notifications highlighted
  - [ ] Unread indicator dot shows
  - [ ] Timestamp shows relative time ("2m ago")
  - [ ] Empty state shows: "No notifications yet"
  - [ ] Empty state includes helpful message

### Notification Interaction
- [ ] **Read/Unread**
  - [ ] Clicking notification marks as read
  - [ ] Unread count decrements
  - [ ] Read notifications styled differently
  - [ ] Mark as read persists after refresh

### Edge Cases
- [ ] **Edge Cases**
  - [ ] 100+ notifications handled (pagination if needed)
  - [ ] Very long notification text handled
  - [ ] Missing notification data handled
  - [ ] Notification for deleted user handled
  - [ ] Notification for deleted parlay handled

---

## 9. CREATOR FLOWS

### Follow/Unfollow
- [ ] **Follow Functionality**
  - [ ] Follow button visible on creator profile
  - [ ] Follow button works
  - [ ] Follower count increments optimistically
  - [ ] Follower count persists after refresh
  - [ ] Notification sent to creator
  - [ ] Cannot follow self
  - [ ] Cannot follow twice (unique constraint)
  - [ ] Follow appears in following list

- [ ] **Unfollow Functionality**
  - [ ] Unfollow button works (when following)
  - [ ] Follower count decrements optimistically
  - [ ] Follower count persists after refresh
  - [ ] Unfollow removes from following list

### Creator Dashboard
- [ ] **Dashboard Stats**
  - [ ] Profile views display correctly
  - [ ] Total unlocks display correctly
  - [ ] Revenue displays correctly
  - [ ] Conversion rate displays correctly
  - [ ] Win rate displays correctly
  - [ ] Win/Loss stats display correctly
  - [ ] Total picks display correctly
  - [ ] Stats update after actions
  - [ ] Stats persist after refresh

- [ ] **Dashboard Content**
  - [ ] Creator parlays show in dashboard
  - [ ] Parlays sorted by date (newest first)
  - [ ] Like counts show correctly
  - [ ] Unlock counts show correctly
  - [ ] Parlay status shows correctly

### Creator Profile
- [ ] **Public Profile**
  - [ ] Profile accessible at `/creator/[username]`
  - [ ] Username displays correctly
  - [ ] Avatar displays correctly
  - [ ] Bio displays correctly
  - [ ] Verified badge shows (if verified)
  - [ ] Follower count shows correctly
  - [ ] Joined date shows correctly
  - [ ] Win rate shows correctly
  - [ ] Win/Loss stats show correctly
  - [ ] Creator parlays show
  - [ ] Follow button works
  - [ ] Share button works

### Profile Views
- [ ] **View Tracking**
  - [ ] Profile view recorded on visit
  - [ ] View count increments
  - [ ] View count shows in dashboard
  - [ ] Self-views not counted (if restriction exists)

### Edge Cases
- [ ] **Edge Cases**
  - [ ] Creator with 0 parlays
  - [ ] Creator with 0 followers
  - [ ] Creator with 0% win rate
  - [ ] Creator with 100% win rate
  - [ ] Very long bio handled
  - [ ] Missing avatar handled

---

## 10. SECURITY & PERMISSIONS

### Row Level Security (RLS)
- [ ] **RLS Enforcement**
  - [ ] `parlay_likes` RLS policies enforced
  - [ ] `followers` RLS policies enforced
  - [ ] `creator_withdrawals` RLS policies enforced
  - [ ] Users can only like/unlike their own likes
  - [ ] Users can only follow/unfollow as themselves
  - [ ] Creators can only view own withdrawals
  - [ ] Public read access works correctly
  - [ ] Private write access enforced

### Server Actions
- [ ] **Action Protection**
  - [ ] All server actions require authentication (where needed)
  - [ ] Unauthenticated requests rejected
  - [ ] User can only modify own data
  - [ ] Creator actions require creator status
  - [ ] Paid parlay posting requires eligibility

### Data Access
- [ ] **Unauthorized Access**
  - [ ] Cannot access other users' account pages
  - [ ] Cannot modify other users' profiles
  - [ ] Cannot unlock own parlays
  - [ ] Cannot like own parlays (if restriction exists)
  - [ ] Cannot follow self
  - [ ] Direct URL access to protected routes redirects

### Data Leakage
- [ ] **Information Disclosure**
  - [ ] No sensitive data in client-side code
  - [ ] No API keys exposed
  - [ ] No user IDs exposed unnecessarily
  - [ ] Error messages don't leak system info
  - [ ] Database errors not exposed to users

### Input Validation
- [ ] **Validation**
  - [ ] Username validation (format, length)
  - [ ] Email validation
  - [ ] Password validation
  - [ ] File upload validation (type, size)
  - [ ] Amount validation (positive, reasonable)
  - [ ] SQL injection prevention (parameterized queries)
  - [ ] XSS prevention (sanitized output)

---

## 11. PERFORMANCE & UX

### Loading States
- [ ] **Loading Indicators**
  - [ ] Feed loading shows spinner/skeleton
  - [ ] Search loading shows spinner
  - [ ] Profile loading shows spinner
  - [ ] Button loading states (disabled during action)
  - [ ] No flickering during loads
  - [ ] Smooth transitions

### Optimistic Updates
- [ ] **Optimistic UI**
  - [ ] Like count updates immediately
  - [ ] Follow count updates immediately
  - [ ] Updates rollback on error
  - [ ] Rollback works correctly
  - [ ] No double-counting after rollback

### Error Recovery
- [ ] **Error Handling**
  - [ ] Network errors handled gracefully
  - [ ] Server errors show user-friendly messages
  - [ ] Retry mechanisms work (if implemented)
  - [ ] Error states don't break UI
  - [ ] Error messages actionable

### Mobile Responsiveness
- [ ] **Mobile UX**
  - [ ] Header responsive (mobile search visible)
  - [ ] Feed cards responsive
  - [ ] Profile pages responsive
  - [ ] Modals work on mobile
  - [ ] Dropdowns work on mobile
  - [ ] Touch targets adequate size
  - [ ] No horizontal scroll

### Performance
- [ ] **Performance Metrics**
  - [ ] Page load < 3 seconds
  - [ ] Feed loads < 2 seconds
  - [ ] Search responds < 500ms
  - [ ] No unnecessary re-renders
  - [ ] Images optimized
  - [ ] No console errors
  - [ ] No memory leaks

---

## 12. CRON JOBS & BACKGROUND TASKS

### Parlay Settlement
- [ ] **Settlement Cron**
  - [ ] Cron endpoint: `/api/cron/settle-parlays`
  - [ ] Cron secret authentication works
  - [ ] Settlement job runs correctly
  - [ ] Only pending parlays processed
  - [ ] Won parlays marked correctly
  - [ ] Lost parlays marked correctly
  - [ ] Win rates recalculated
  - [ ] Errors logged but don't crash
  - [ ] Idempotent (safe to retry)

### Cron Security
- [ ] **Security**
  - [ ] Cron secret required
  - [ ] Invalid secret rejected
  - [ ] Cron endpoint not publicly accessible
  - [ ] Rate limiting (if implemented)

---

## 13. REFERRAL SYSTEM

### Referral Flow
- [ ] **Referral Signup**
  - [ ] Referral code captured from URL (`?ref=CODE`)
  - [ ] Referral code stored on signup
  - [ ] Referral relationship created
  - [ ] Referrer and referred both get rewards (if implemented)
  - [ ] Rewards credited correctly

### Referral Display
- [ ] **Referral UI**
  - [ ] Referral code shows on account page
  - [ ] Referral stats show (if implemented)
  - [ ] Referral link shareable

---

## 14. INTEGRATION POINTS

### External APIs
- [ ] **Odds API**
  - [ ] Sports endpoint works: `/api/odds/sports`
  - [ ] Games endpoint works: `/api/odds/games`
  - [ ] Player props endpoint works: `/api/odds/player-props`
  - [ ] API errors handled gracefully
  - [ ] Fallback when API unavailable

### Supabase
- [ ] **Database**
  - [ ] All queries use server client
  - [ ] No client-side Supabase access
  - [ ] RLS policies active
  - [ ] Migrations applied
  - [ ] Indexes exist for performance

### Storage
- [ ] **File Storage**
  - [ ] Avatar uploads to Supabase Storage
  - [ ] Public URLs generated correctly
  - [ ] File permissions correct
  - [ ] Old files cleaned up (if implemented)

---

## 15. ROUTING & NAVIGATION

### Routes
- [ ] **Route Access**
  - [ ] `/` redirects to `/app`
  - [ ] `/app` accessible to authenticated users
  - [ ] `/app` redirects to `/auth` if not authenticated
  - [ ] `/account` accessible to authenticated users
  - [ ] `/account` redirects if not authenticated
  - [ ] `/creator/[username]` accessible to all
  - [ ] `/post` accessible to creators only
  - [ ] `/post` redirects if not creator
  - [ ] Invalid routes show 404

### Navigation
- [ ] **Navigation Flow**
  - [ ] Header links work
  - [ ] Footer links work (if exists)
  - [ ] Back button works
  - [ ] Browser history works
  - [ ] Deep links work
  - [ ] Query parameters preserved

---

## 16. DATA CONSISTENCY

### Balance Consistency
- [ ] **Balance Accuracy**
  - [ ] Balance always server-authoritative
  - [ ] Balance never computed client-side
  - [ ] Balance consistent across pages
  - [ ] Balance updates immediately after transactions
  - [ ] No balance discrepancies

### Count Consistency
- [ ] **Count Accuracy**
  - [ ] Like counts accurate
  - [ ] Unlock counts accurate
  - [ ] Follower counts accurate
  - [ ] Counts update after mutations
  - [ ] No double-counting
  - [ ] No missing counts

### State Consistency
- [ ] **State Management**
  - [ ] Like state persists
  - [ ] Follow state persists
  - [ ] Unlock state persists
  - [ ] States sync across pages
  - [ ] No stale data

---

## 17. EDGE CASES & STRESS TESTS

### High Volume
- [ ] **Load Testing**
  - [ ] Feed with 1000+ parlays
  - [ ] Creator with 1000+ followers
  - [ ] User with 1000+ unlocked parlays
  - [ ] Rapid clicking (like/unlike)
  - [ ] Rapid search typing
  - [ ] Multiple tabs open

### Data Edge Cases
- [ ] **Data Scenarios**
  - [ ] User with no parlays
  - [ ] Creator with no followers
  - [ ] Parlay with no likes
  - [ ] Parlay with no unlocks
  - [ ] Very long usernames
  - [ ] Very long captions
  - [ ] Special characters in usernames
  - [ ] Unicode characters handled

### Network Edge Cases
- [ ] **Network Scenarios**
  - [ ] Slow network (3G simulation)
  - [ ] Intermittent connectivity
  - [ ] Request timeout
  - [ ] Server error (500)
  - [ ] Rate limiting (429)

### Browser Edge Cases
- [ ] **Browser Compatibility**
  - [ ] Chrome (latest)
  - [ ] Firefox (latest)
  - [ ] Safari (latest)
  - [ ] Edge (latest)
  - [ ] Mobile Safari
  - [ ] Mobile Chrome

---

## 18. ACCESSIBILITY

### Basic A11y
- [ ] **Accessibility**
  - [ ] Keyboard navigation works
  - [ ] Focus indicators visible
  - [ ] Screen reader friendly (if applicable)
  - [ ] Color contrast adequate
  - [ ] Text readable
  - [ ] Interactive elements accessible

---

## LAUNCH BLOCKERS (MUST FIX)

### Critical Issues
- [ ] **Security**
  - [ ] No SQL injection vulnerabilities
  - [ ] No XSS vulnerabilities
  - [ ] RLS policies enforced on all tables
  - [ ] Server actions require authentication
  - [ ] No sensitive data in client code
  - [ ] Webhook signature verification works

- [ ] **Data Integrity**
  - [ ] Balance calculations accurate
  - [ ] No double-charging possible
  - [ ] No negative balances possible
  - [ ] Transaction atomicity guaranteed
  - [ ] Referral rewards calculated correctly

- [ ] **Core Functionality**
  - [ ] Authentication works end-to-end
  - [ ] Parlay posting works
  - [ ] Parlay unlocking works
  - [ ] Payments process correctly
  - [ ] Webhooks process correctly

- [ ] **User Experience**
  - [ ] No broken pages
  - [ ] No infinite loading states
  - [ ] Error messages user-friendly
  - [ ] Mobile experience acceptable

---

## HIGH-RISK BUT ACCEPTABLE FOR V1

### Known Limitations
- [ ] **Acceptable Risks**
  - [ ] Search performance with 10,000+ creators (may need pagination)
  - [ ] Feed performance with 10,000+ parlays (may need pagination)
  - [ ] No real-time notifications (polling only)
  - [ ] Avatar upload uses full page reload (not ideal but works)
  - [ ] No email verification enforcement (users can use app without confirming)
  - [ ] Settlement cron may need manual monitoring
  - [ ] No automated testing (manual QA only)

---

## POST-LAUNCH IMPROVEMENTS

### Enhancements
- [ ] **Future Improvements**
  - [ ] Add pagination to feed
  - [ ] Add pagination to search
  - [ ] Implement real-time notifications (Supabase Realtime)
  - [ ] Add email verification enforcement
  - [ ] Optimize avatar upload (no page reload)
  - [ ] Add automated tests
  - [ ] Add error tracking (Sentry, etc.)
  - [ ] Add analytics
  - [ ] Add rate limiting
  - [ ] Add caching strategy
  - [ ] Optimize database queries
  - [ ] Add image optimization
  - [ ] Add SEO meta tags
  - [ ] Add sitemap
  - [ ] Add robots.txt

---

## TESTING NOTES

### Test Environment
- **Staging URL:** [To be provided]
- **Test Stripe Account:** Use test mode
- **Test Users:** Create test accounts for each role
- **Test Data:** Seed with realistic data

### Test Accounts Needed
- Regular user (non-creator)
- Creator user (with subscription)
- Creator with paid posts
- Creator with earnings
- User with balance
- User with unlocked parlays

### Critical Test Scenarios
1. **End-to-End User Journey**
   - Signup → Verify Email → Browse Feed → Unlock Parlay → View Profile

2. **Creator Journey**
   - Signup → Subscribe → Post Free Parlay → Post Paid Parlay → View Earnings → Withdraw

3. **Payment Flow**
   - Deposit → Unlock Paid Parlay → Verify Balance → Verify Creator Earnings

4. **Edge Cases**
   - Rapid actions (spam clicking)
   - Network failures
   - Concurrent operations
   - Large datasets

---

## SIGN-OFF

- [ ] All launch blockers resolved
- [ ] All critical flows tested
- [ ] Security audit passed
- [ ] Performance acceptable
- [ ] Mobile experience acceptable
- [ ] Ready for production launch

**Tested By:** _________________  
**Date:** _________________  
**Approved By:** _________________  
**Date:** _________________
