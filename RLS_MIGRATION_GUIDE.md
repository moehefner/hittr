# RLS Migration Guide - Step by Step

## 🎯 Overview

This guide will walk you through safely enabling Row Level Security (RLS) on your Supabase database. RLS ensures users can only access their own data, which is **critical for security**.

---

## ⚠️ IMPORTANT: What You Need to Know First

### Current Setup
- Your code uses `createSupabaseServerClient()` which uses the **anon key** with user sessions
- RLS will apply to all queries made with user sessions
- Some operations (webhooks, settlement) will **need service role** to bypass RLS

### Service Role Key
- The service role key is in your Supabase dashboard: **Settings → API → service_role key**
- **NEVER expose the service role key to the client** - it bypasses all security
- Only use it in server-side code (API routes, server actions)

---

## 📋 Pre-Migration Checklist

Before running the migration, verify:

- [ ] You have access to your Supabase dashboard
- [ ] You have the service role key saved (Settings → API → service_role key)
- [ ] You have a backup of your database (Supabase dashboard → Settings → Database → Backups)
- [ ] You can test the application after migration
- [ ] You understand what RLS does (users can only see their own data)

---

## 📝 Step 1: Review the Migration File

The migration file is: `supabase/migrations/20250111000000_enable_rls_policies.sql`

**Read through it** to understand what it does:
- Enables RLS on all tables
- Creates policies for users to access their own data
- Creates policies for service role (system operations)
- Allows public reads where needed (feed, creator profiles)

---

## 📝 Step 2: Test in Local Development (Recommended)

If you're using Supabase locally:

1. **Start your local Supabase:**
   ```bash
   supabase start
   ```

2. **Apply the migration locally:**
   ```bash
   supabase migration up
   ```

3. **Test your application:**
   - Login as a user
   - Check account page (should show your data)
   - Check feed (should show all parlays)
   - Try unlocking a parlay (should work)
   - Check wallet history (should show your transactions)

4. **If something breaks:**
   - Check the browser console for errors
   - Check Supabase logs: `supabase logs`
   - Review the error messages
   - If needed, revert: `supabase migration down`

---

## 📝 Step 3: Apply Migration to Production

### Option A: Using Supabase Dashboard (Easiest for First Time)

1. **Open Supabase Dashboard:**
   - Go to your project: https://supabase.com/dashboard
   - Select your project

2. **Open SQL Editor:**
   - Click **SQL Editor** in the left sidebar
   - Click **New Query**

3. **Copy the Migration SQL:**
   - Open the file: `supabase/migrations/20250111000000_enable_rls_policies.sql`
   - Copy **ALL** the SQL code

4. **Paste and Run:**
   - Paste the SQL into the SQL Editor
   - Click **Run** (or press Ctrl+Enter)
   - Wait for "Success" message

5. **Verify:**
   - Check the output - it should show "Success. No rows returned"
   - If you see errors, **STOP** and review them

### Option B: Using Supabase CLI (If You Have It Set Up)

1. **Link your project (if not already):**
   ```bash
   supabase link --project-ref your-project-ref
   ```

2. **Apply migration:**
   ```bash
   supabase db push
   ```

---

## ✅ Step 4: Post-Migration Verification

After the migration runs successfully:

### 4.1 Test User-Facing Features

1. **Login as a user:**
   - Go to your app
   - Login with a test account
   - Check account page - should show your data

2. **Test Feed:**
   - Go to feed page
   - Should show all parlays (public read works)

3. **Test Wallet:**
   - Go to account → Wallet tab
   - Should show only your transactions

4. **Test Unlocking Parlay:**
   - Find a parlay in the feed
   - Try to unlock it
   - Should work if you have balance

5. **Test Creator Features (if you're a creator):**
   - Go to account → Dashboard tab
   - Should show your parlays
   - Should show your earnings

### 4.2 Verify System Operations Work

**IMPORTANT:** These will likely fail initially because they need service role:

1. **Test Webhook (Stripe deposit):**
   - Make a test deposit
   - Check if deposit appears in wallet
   - If it fails, webhook needs service role (see fixes below)

2. **Test Settlement:**
   - Wait for settlement cron to run
   - Check if parlays settle
   - If it fails, settlement needs service role (see fixes below)

---

## 🔧 Step 5: Fix Operations That Need Service Role

After RLS is enabled, these operations will fail because they need service role:

### 5.1 Webhook Handler

**File:** `src/app/api/stripe/webhook/route.ts`

**Current code (line 35):**
```typescript
const supabase = await createSupabaseServerClient();
```

**Needs to be:**
```typescript
// Use service role for webhooks (no user session)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

**Add to .env.local:**
```
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### 5.2 Settlement Job

**File:** `src/app/actions/settleParlay.ts` and `src/app/actions/runSettlementJob.ts`

**Current code:**
```typescript
const supabase = await createSupabaseServerClient();
```

**Needs to be:**
```typescript
// Use service role for settlement (system operation)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

### 5.3 Creator Earnings Updates

**File:** `src/app/actions/unlockParlayWithBalance.ts` (lines 107-118)

**Current code:**
```typescript
const { data: creatorData } = await supabase
  .from("creators")
  .select("earnings_cents")
  .eq("user_id", parlay.creator_id)
  .single();

await supabase
  .from("creators")
  .update({ earnings_cents: newEarnings })
  .eq("user_id", parlay.creator_id);
```

**Needs to be:**
```typescript
// Use service role for creator earnings (user updating another user's data)
const serviceSupabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const { data: creatorData } = await serviceSupabase
  .from("creators")
  .select("earnings_cents")
  .eq("user_id", parlay.creator_id)
  .single();

await serviceSupabase
  .from("creators")
  .update({ earnings_cents: newEarnings })
  .eq("user_id", parlay.creator_id);
```

### 5.4 Notification Creation

**File:** `src/lib/server/notifications.ts` (line 75)

**Current code:**
```typescript
const supabase = await createSupabaseServerClient();
```

**Needs to be:**
```typescript
// Use service role for notifications (system operation)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

**Note:** If notifications are created by user actions (like after unlock), you might be able to keep using the user session. Test first.

---

## ✅ Step 6: Final Verification Checklist

After applying fixes, verify:

- [ ] User login works
- [ ] Account page shows user's data
- [ ] Feed shows all parlays
- [ ] Wallet shows user's transactions
- [ ] Unlocking parlays works
- [ ] Creator dashboard shows creator's parlays and earnings
- [ ] Webhook deposits appear in wallet
- [ ] Settlement cron runs successfully
- [ ] Creator earnings update correctly
- [ ] Notifications are created

---

## 🚨 Troubleshooting

### Error: "new row violates row-level security policy"

**Cause:** A query is trying to insert/update data without proper permissions.

**Fix:**
- Check if the operation needs service role
- Verify the user is authenticated
- Check the RLS policy for that table

### Error: "permission denied for table"

**Cause:** RLS is blocking access.

**Fix:**
- Verify the policy exists for that operation
- Check if service role is needed
- Verify user authentication

### Webhook/Settlement Failing

**Cause:** Using anon key instead of service role.

**Fix:**
- Update to use service role key
- Add `SUPABASE_SERVICE_ROLE_KEY` to environment variables
- Redeploy if needed

### Creator Earnings Not Updating

**Cause:** User session cannot update another user's creator row.

**Fix:**
- Use service role for creator earnings updates
- See fixes in Step 5.3

---

## 📚 Understanding RLS Policies

### User Policies
- Users can **SELECT** their own rows: `auth.uid() = user_id`
- Users can **UPDATE** their own rows: `auth.uid() = user_id`
- Users can **INSERT** their own rows: `auth.uid() = user_id`

### Creator Policies
- Creators can see unlocks of their parlays: `EXISTS (SELECT 1 FROM parlays WHERE ...)`
- Creators can update their own parlays: `auth.uid() = creator_id`

### Public Policies
- Anyone authenticated can **SELECT** all parlays (for feed)
- Anyone authenticated can **SELECT** creator profiles (for profiles)

### Service Role Policies
- Service role can do **ALL** operations (bypasses RLS)
- Used for webhooks, settlement, system operations

---

## 🎉 You're Done!

Once everything is verified:
1. RLS is enabled and protecting your data
2. Users can only see their own data
3. System operations use service role
4. Your application is more secure!

---

## 📞 Need Help?

If something breaks:
1. Check browser console for errors
2. Check Supabase logs (Dashboard → Logs)
3. Review the error messages
4. Verify service role is set correctly
5. Test with a simple query in SQL Editor

Remember: RLS is a safety feature. It's better to be too restrictive and fix it than to be too permissive and have a security issue.
