# Hittr — Full Project Completion & Wiring Audit

**Date:** 2025-01-22  
**Scope:** Entire app; no code changes. Analysis and report only.

---

## 1. AUTH / SESSION

### 1.1 Login
- **Flow:** `src/app/auth/page.tsx` → sign-in (password or OAuth) → redirect.
- **Password:** `signInWithPassword`; supports email or username (lookup from `users`). On success: `router.push(returnTo)` or `returnTo?unlock=...`. **Partially wired.** Username lookup uses `users.username` (normalized uppercase). "Forgot Password?" is a non-functional button (line 161).
- **OAuth (Google/Discord):** `signInWithOAuth` with `redirectTo` origin + return path. **Fully wired** for redirect; no client-side error handling when `error` is set (loading stays true, user may be stuck).
- **Email confirmation:** `onAuthStateChange` listens for `SIGNED_IN` / `TOKEN_REFRESHED` and `router.replace("/app")`. Check on mount via `getSession`. **Fully wired.**
- **Root cause:** Forgot password unimplemented; OAuth error UX weak (loading never cleared on error in some paths).

### 1.2 Logout (header + settings)
- **Header:** `src/components/app/HeaderDropdown.tsx` (lines 57–61). Dynamic `import("@/lib/supabase/client")`, `signOut()`, then `window.location.href = "/auth"`. **Fully wired.**
- **Settings:** `src/components/app/SettingsTab.tsx` (lines 312–317). Same pattern: dynamic import, `signOut()`, `window.location.href = "/auth"`. **Fully wired.**
- **Dead code:** `AppHeader.tsx` defines `handleLogout` (lines 191–194) and imports `supabaseBrowserClient` / `LogOut` but never uses them; logout is only in `HeaderDropdown`. **No functional impact.**

### 1.3 Session persistence
- **Middleware:** `src/middleware.ts`. Uses `createServerClient` with cookie get/set/remove; calls `getSession()` to refresh. **Fully wired.**
- **AuthProvider:** `src/providers/AuthProvider.tsx`. `getUser()` on init, `onAuthStateChange` for updates, `ensureUserRow` on sign-in. **Fully wired.**
- **Persistence:** Supabase auth cookie; middleware refreshes on each request. **Fully wired.**

### 1.4 Logged-in vs logged-out behavior
- **Middleware:** Logged-in users on `/auth` → redirect to `/app`. `/app` has no auth gate. **Fully wired.**
- **App:** `AppHeader` / `HeaderDropdown` show balance, Post, notifications when authenticated; otherwise Info dropdown + Sign Up/In. **Fully wired.**
- **Feed:** Unlock without login → `router.push(\`/auth?returnTo=/app&unlock=${id}\`)`. Post-login unlock param handled in `AppFeed` (lines 135–155). **Fully wired.**

**AUTH SUMMARY:** Login, logout, session, and redirects are **complete** except forgot-password and OAuth error handling. No duplicated logout logic; both header and settings use the same signOut + redirect pattern.

---

## 2. SEARCH

### 2.1 Search input lifecycle
- **State:** `AppHeader.tsx`: `searchQuery`, `searchResults`, `isSearching`, `isSearchOpen`, `isSearchFocused`, `searchTimeoutRef`, `searchRef`.
- **Desktop:** Input in `hidden sm:flex` block; `onFocus` sets `isSearchFocused` + `isSearchOpen`; `onBlur` uses `setTimeout(200)` then `setIsSearchFocused(false)`.
- **Mobile:** Input in `sm:hidden` block; `onFocus` only sets `isSearchOpen(true)` when `searchResults.length > 0` **or** `searchQuery.trim().length >= 2` (lines 428–431). **Partially wired:** focusing an empty mobile input never opens the dropdown.

### 2.2 Result click behavior
- **Desktop & mobile:** Result buttons call `handleCreatorClick(creator.username)`, then `setIsSearchOpen(false)`, `setSearchQuery("")`, `setSearchResults([])`.
- **`handleCreatorClick`:** `router.push(\`/creator/${username}\`)` only (lines 186–188). **No modal.** Search always navigates to profile.

### 2.3 State reset behavior
- **On result click:** Query, results, and dropdown reset. **Correct.**
- **Click-outside:** `useEffect` (lines 113–124) listens `mousedown`; if target outside `searchRef.current`, sets `isSearchOpen(false)` and `isSearchFocused(false)`.

### 2.4 Why search sometimes freezes / breaks

**Root causes:**

1. **Single `searchRef` shared by desktop and mobile**  
   Both blocks use `ref={searchRef}` (desktop ~251, mobile 421). The ref attaches to the **last** mounted node (mobile). On **desktop**, the visible input is in the desktop div, which is **not** inside `searchRef.current` (mobile). So **any** mousedown (including on the desktop input) is treated as “outside” → dropdown closes and focus cleared. **Result:** desktop search dropdown closes immediately or right after focus; appears “frozen” or “not working.”

2. **Click-outside vs result click**  
   Click-outside uses `mousedown`. Result buttons use `onClick` (mouseup). When user clicks a result, `mousedown` fires first → we close dropdown and clear state → dropdown unmounts before `click` → the result button’s `onClick` may not run. **Result:** user reports “click doesn’t work” or “nothing happens” when selecting a creator.

3. **Empty-query debounce effect loop**  
   Effect deps: `[searchQuery, isSearchFocused, isSearchOpen]` (line 109).  
   “Empty + focused” branch (64–77): `setIsSearching(true)`, `setIsSearchOpen(true)`, then `setTimeout(100ms, searchCreators(""))`. Effect re-runs when `isSearchOpen` / `isSearching` change. Cleanup clears the timeout. Each re-run clears the previous timeout and sets a new one → **the 100ms timer never completes**. `searchCreators("")` is **never** called. **Result:** “default creators” on empty focus never loads.

4. **`searchCreators("")` returns `[]` anyway**  
   `src/app/actions/searchCreators.ts` (lines 15–17): `if (!query || query.trim().length < 2) return []`. Empty query always returns `[]`. **Result:** even if we fixed the effect, “default creators” would still be empty unless the action is changed to support empty query.

5. **Mobile focus**  
   Mobile `onFocus` only opens dropdown when there are already results or 2+ chars. **Result:** user can’t open dropdown by focusing empty mobile search.

**SEARCH SUMMARY:**  
- **Fully wired:** Typing 2+ chars eventually triggers `searchCreators` (debounce works when not in empty branch); result UI and `handleCreatorClick` navigation exist.  
- **Partially wired:** Desktop dropdown broken by ref + click-outside; mobile dropdown doesn’t open on empty focus.  
- **Broken:** Default creators on empty focus (effect loop + action returns `[]`); result click often lost due to mousedown closing dropdown first.

---

## 3. CREATOR PROFILE MODAL

### 3.1 Single source of truth
- **Owner:** `AppFeed` only. `CreatorProfileModal` is rendered in `AppFeed` (lines 319–327).  
- **AppHeader:** Modal and `selectedCreator` state were removed; search only navigates. **No duplicate modal.**

### 3.2 How data is fetched
- **Feed:** Creator click → `handleCreatorClick(parlay)` → `getCreatorPreview(username)` → `setSelectedCreator` with `{ name, avatar, level, winRate, last10, followers, totalParlays, isFollowing, userId, isVerified }`. **Fully wired.**
- **Modal:** Receives `creator`, `isOpen`, `onClose`, `onViewProfile`. Uses `creator` for display; local state for `isFollowing` / `followersCount` synced via `useEffect` when `creator` changes.

### 3.3 Who owns open/close
- **Open:** `AppFeed` sets `selectedCreator` → `isOpen={!!selectedCreator}`.  
- **Close:** `onClose` clears `selectedCreator` and `selectedCreatorUsername`. Dialog uses `onOpenChange={onClose}`. **Fully wired.**

### 3.4 Why it “worked before and doesn’t now”
- **Before:** Modal lived in both `AppHeader` and `AppFeed`. Two modals, two `selectedCreator` sources. Search click updated Header state; feed click updated Feed state. Conflicting state and focus led to “empty/broken” modal (e.g. wrong or cleared creator).
- **After:** Modal only in `AppFeed`. Search no longer opens the modal; it only navigates to `/creator/[username]`.  
- **Current gap:** If the desired behavior is “search result click **opens** the modal,” that’s **not** wired. `AppHeader` and `AppFeed` are siblings; there’s no shared state or callback. **To support “search opens modal” you must either:** (a) lift modal state to a common parent (e.g. app layout) and pass down, or (b) use a global store/context, or (c) keep “search → navigate” and “feed → modal” as-is.

**CREATOR MODAL SUMMARY:**  
- **Fully wired:** Feed creator click → preview → modal open/close; single source of truth in `AppFeed`.  
- **Not wired:** Search result click → open modal (by design post-removal; would require architecture change to add).

---

## 4. FEED / PARLAYS

### 4.1 Locked vs unlocked logic
- **Source:** `getFeedParlays` (`src/app/actions/getFeedParlays.ts`).  
- **Rule:** `isUnlocked = isCreator || hasUnlocked`; `isLocked = !isUnlocked`. `hasUnlocked` from `parlay_unlocks` for current user. Free parlays are **not** auto-unlocked. **Fully wired** and consistent.

### 4.2 Leg visibility rules
- **`ParlayFeedClient`** (lines 108–121):  
  - Unlocked → all legs visible.  
  - Locked, 1 leg → all blurred.  
  - Locked, 2+ legs → first visible, rest blurred.  
- **`FeedCard`:** Blur/style by `p.isVisible` and `isSettled`. Logos always shown. **Fully wired.**

### 4.3 Settled behavior
- **Feed:** `status` is `pending` | `won` | `lost` | `void`. Settled cards show status badge; legs unblurred when `isSettled`. **Fully wired.**  
- **Unlock:** `unlockParlayWithBalance` rejects non-`pending` parlays. Unlock button gated by `parlay.status === "pending"` in `ParlayFeedClient` (line 135). **Fully wired.**

### 4.4 Creator click behavior
- **Feed:** `FeedCard` has `onCreatorClick` → `ParlayFeedClient` passes `onCreatorClick(parlay)` from `AppFeed.handleCreatorClick` → fetches preview, sets `selectedCreator` → modal opens. **Fully wired.**

### 4.5 FeedCard “verified” badge
- **Issue:** `FeedCard` (lines 137–139) **always** shows a checkmark next to the creator. It does **not** use `isVerified`.  
- **Data:** `getFeedParlays` does not return `is_verified` for the creator; `ParlayFeedClient` doesn’t pass it. **Result:** every creator appears “verified” in the feed. **Bug.**

**FEED SUMMARY:** Locked/unlocked, leg visibility, settled state, and creator-click → modal are **complete**. **Must fix:** conditional verified badge using real `is_verified` (and wiring it from feed data).

---

## 5. DATA INTEGRITY

### 5.1 Users table
- **Trigger:** `handle_new_auth_user` creates `users` (id, username, created_at) and `wallets` (user_id, balance_cents) on `auth.users` insert.  
- **`ensureUserRow`:** Inserts `users` (id, email, created_at) and `wallets` if missing; used by `AuthProvider` and webhooks.  
- **Balance:** App uses **`users.balance_cents`** (`getUserBalance`, RPCs, webhook, referrals). Migration `20250103000000` adds `balance_cents` default 0; `20250109000000` adds CHECK. **Consistent.**

### 5.2 Wallets table
- **Usage:** Trigger and `ensureUserRow` create rows. Balance operations use **`users.balance_cents`**, not `wallets.balance_cents`.  
- **RPCs:** `deduct_user_balance` / `increment_user_balance` update `users`. **No mismatch in active flows.**

### 5.3 Followers table
- **Schema:** `follower_id`, `creator_id` → `auth.users(id)`.  
- **Usage:** `getCreatorPreview` uses `creator_id` = creator’s `users.id`; `followCreator` / `unfollowCreator` use `creator_id` = `users.id`. **Fully aligned.**

### 5.4 Unlocks
- **Canonical store:** `parlay_unlocks` (user_id, parlay_id, price_cents, etc.).  
- **Feed:** Unlock counts and “user has unlocked” from `parlay_unlocks`. **Fully wired.**  
- **Unlock flow:** `unlockParlayWithBalance` → RPC deduct → insert `parlay_unlocks` → creator/platform updates. Idempotency via unique constraint. **Fully wired.**

### 5.5 Wallet / balance flows
- **Deposit:** Stripe webhook → `wallet_deposits` insert → `users.balance_cents` update. **Fully wired.**  
- **Unlock:** RPC deduct, `parlay_unlocks` insert, creator earnings, platform ledger. **Fully wired.**  
- **Referrals:** `referralRewards` reads/updates `users.balance_cents`. **Fully wired.**

**DATA INTEGRITY SUMMARY:** Users, followers, unlocks, and balance flows are consistent with the DB schema. **No critical mismatches** for current features.

---

## 6. RELIABILITY

### 6.1 Race conditions
- **Unlock:** RPC + unique constraint prevent double-unlock. **Mitigated.**  
- **Auth redirect:** Sign-in uses `router.push` immediately; no explicit wait for session refresh. Theoretic race with middleware on first post-login request; in practice usually fine. **Low risk.**  
- **Search:** Effect loop (empty branch) and click-outside vs result click cause flakiness. **See Section 2.**

### 6.2 Stale closures
- **`AppFeed` unlock-effect (lines 135–155):** Uses `handleUnlockClick` in deps via eslint-disable. `handleUnlockClick` is stable enough for the unlock param flow; minor risk of stale closure if `handleUnlockClick` were to change often. **Acceptable for now.**

### 6.3 Event handlers that can silently fail
- **Notifications `markNotificationRead`:** Errors caught and ignored (AppHeader ~186–198). **Intentional.**  
- **Creator preview:** Errors logged; modal gets fallback creator. **Handled.**  
- **Like/unlike:** Optimistic update + rollback on error. **Handled.**  
- **Avatar upload:** `updateAvatar` failures don’t show user-visible error; user may think nothing happened. **Should surface error.**

### 6.4 React state anti-patterns
- **Search effect:** Setting `isSearchOpen` / `isSearching` inside an effect that depends on them causes the empty-query loop. **Anti-pattern.**  
- **Two refs, one `searchRef`:** Using the same ref for two different DOM nodes (desktop vs mobile) is misleading and causes incorrect click-outside behavior. **Anti-pattern.**

---

## 7. ADDITIONAL ITEMS (USER‑REPORTED)

### 7.1 “Creator profile modal needs wiring”
- **Feed:** Creator click → modal is wired.  
- **Search:** Creator click → navigate only; modal is **not** wired.  
- **To “wire” search → modal:** Lift modal state to a shared parent or use context/store, and have search result click set that state (and optionally fetch preview) instead of only navigating.

### 7.2 “Search bar doesn’t work”
- **Explained by:** Section 2 (ref/click-outside, effect loop, empty `searchCreators`, mobile focus). Fixing those root causes should address it.

### 7.3 “Crop avatar before uploading”
- **Current:** `updateAvatar` accepts a `File` and uploads as-is. No crop/resize.  
- **Location:** `src/app/actions/updateAvatar.ts`; trigger in `AccountPageClient` (and account `[username]` if same flow).  
- **Needed:** Client-side crop (e.g. canvas or library) → export cropped blob → pass that to `updateAvatar`. **Not implemented.**

---

## 8. EXPLICIT LISTS

### 8.1 COMPLETE (no change required)
- Auth: Login (except forgot password), logout (header + settings), session refresh, middleware redirects.
- Auth: `ensureUserRow` on sign-in; `AuthProvider` and session usage.
- Unlock: Flow, idempotency, balance deduct, `parlay_unlocks`, creator/platform updates.
- Feed: Locked/unlocked rules, leg visibility, settled display, creator click → modal.
- Creator modal: Single owner (`AppFeed`), data fetch, open/close.
- Data: `users`, `followers`, `parlay_unlocks`, balance in `users.balance_cents`, Stripe webhook, referrals.
- AddBalanceModal: Deposit flow, success → reload; used from header and insufficient-balance flow.

### 8.2 MUST FIX BEFORE LAUNCH
1. **Search**
   - Use **separate** refs for desktop and mobile search, **or** a single wrapper that contains both, so click-outside correctly detects “inside search.”
   - Avoid closing the dropdown on **mousedown** when the target is a result button (e.g. use `click` or check target before closing).
   - Fix **empty-query** effect: don’t set `isSearchOpen` / `isSearching` in the same effect that depends on them for the empty branch; **or** debounce without effect re-trigger (e.g. ref-based timer).
   - Decide what “default creators” means: either implement in `searchCreators` for `""` and fix the effect, or remove the empty-query UI.
   - **Mobile:** Allow opening dropdown on focus even when empty (or clearly document that 2+ chars are required).

2. **Creator verified badge**
   - Make FeedCard checkmark **conditional** on `isVerified`.
   - Add `is_verified` (or equivalent) to feed data and pass it through `ParlayFeedClient` → `FeedCard`.

3. **Avatar**
   - Add **crop-before-upload** (client-side) and pass cropped image to `updateAvatar`.
   - Show a **clear error** when `updateAvatar` fails (e.g. toast or inline message).

4. **Creator modal from search (if required)**
   - If product requirement is “search result click opens modal,” implement shared state (or context) and wire search result click to open the same modal used by the feed.

### 8.3 DO NOT TOUCH (stable / high‑risk)
- Auth: `AuthProvider` init, `onAuthStateChange`, `ensureUserRow` usage.
- Auth: Logout pattern (dynamic import, `signOut`, `window.location.href = "/auth"`) in `HeaderDropdown` and `SettingsTab`.
- Middleware: Session refresh and `/auth` redirect for logged-in users.
- Unlock: `unlockParlayWithBalance`, RPCs, `parlay_unlocks` insert, platform ledger.
- `getFeedParlays`: Locked/unlocked and `viewerId` logic.
- `CreatorProfileModal` component API (`isOpen`, `onClose`, `creator`, `onViewProfile`).
- DB: `users.balance_cents` as source of truth; RPCs; trigger creating `users` + `wallets`.

---

## 9. FILE & LINE REFERENCE QUICK INDEX

| Topic | File | Lines |
|-------|------|-------|
| Auth page, login, OAuth | `src/app/auth/page.tsx` | 36–60, 176–213, 363–412 |
| Logout header | `src/components/app/HeaderDropdown.tsx` | 57–61 |
| Logout settings | `src/components/app/SettingsTab.tsx` | 312–317 |
| AuthProvider, ensureUserRow | `src/providers/AuthProvider.tsx` | 24–78 |
| Middleware | `src/middleware.ts` | 1–62 |
| Search state, effect, ref | `src/components/app/AppHeader.tsx` | 44–53, 54–125, 217–238, 419–421 |
| searchCreators | `src/app/actions/searchCreators.ts` | 14–42 |
| Creator modal | `src/components/app/AppFeed.tsx` | 56–67, 204–261, 319–327 |
| Creator modal UI | `src/components/app/CreatorProfileModal.tsx` | 33–194 |
| Feed locked/unlocked | `src/app/actions/getFeedParlays.ts` | 206–217, 222–251 |
| Leg visibility | `src/components/parlay/ParlayFeedClient.tsx` | 108–121 |
| FeedCard verified | `src/components/app/FeedCard.tsx` | 137–139 |
| updateAvatar | `src/app/actions/updateAvatar.ts` | 1–60 |
| Avatar trigger | `src/app/account/[username]/AccountPageClient.tsx` | 234–247 |
| ensureUserRow | `src/lib/auth/ensureUserRow.ts` | 1–32 |
| Balance RPCs | `supabase/migrations/20250109000000_financial_safety.sql` | 11–46 |
| Users balance_cents | `supabase/migrations/20250103000000_add_parlay_unlock_earnings_fields.sql` | 10–11 |

---

**End of audit.** Use this document to prioritize fixes and avoid regressions. Do not modify code based on this report until you explicitly decide to implement the recommended changes.
