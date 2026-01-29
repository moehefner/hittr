# 🚀 HITTR Quick Launch Checklist
**Time to Launch: 2-3 Hours**

---

## ⚡ **STEP 1: Environment Variables (15 min)**

Go to Vercel Dashboard → Your Project → Settings → Environment Variables

Add these (copy from your local `.env.local` or Supabase/Stripe dashboards):

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
STRIPE_SECRET_KEY
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
STRIPE_WEBHOOK_SECRET
STRIPE_CREATOR_PRICE_ID
ODDS_API_KEY
CRON_SECRET (generate a random string)
```

**✅ Check:** All variables are set and match your production keys (not test keys)

---

## ⚡ **STEP 2: Apply RLS Migration (10 min)**

1. Go to Supabase Dashboard → SQL Editor
2. Open file: `supabase/migrations/20250111000000_enable_rls_policies.sql`
3. Copy entire contents
4. Paste into SQL Editor
5. Click "Run"
6. Verify: Check "Policies" tab for each table - should see policies listed

**✅ Check:** No errors in SQL execution

---

## ⚡ **STEP 3: Configure Stripe Webhook (10 min)**

1. Go to Stripe Dashboard → Developers → Webhooks
2. Click "Add endpoint"
3. URL: `https://yourdomain.vercel.app/api/stripe/webhook`
4. Select events:
   - `payment_intent.succeeded`
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `account.updated`
5. Copy "Signing secret" (starts with `whsec_`)
6. Add to Vercel env vars as `STRIPE_WEBHOOK_SECRET`

**✅ Check:** Webhook endpoint shows as "Enabled" in Stripe

---

## ⚡ **STEP 4: Set Up Vercel Cron (5 min)**

1. Create `vercel.json` in project root (if not exists):

```json
{
  "crons": [{
    "path": "/api/cron/settle-parlays",
    "schedule": "0 * * * *"
  }]
}
```

2. In Vercel Dashboard → Your Project → Settings → Cron Jobs
3. Add cron job:
   - Path: `/api/cron/settle-parlays`
   - Schedule: `0 * * * *` (every hour)
   - Headers: Add `x-cron-secret: [your CRON_SECRET value]`

**✅ Check:** Cron job appears in Vercel dashboard

---

## ⚡ **STEP 5: Fix TypeScript Errors (30-60 min)**

1. Run locally: `npm run build`
2. Fix all TypeScript errors shown
3. Fix all ESLint errors shown
4. Update `next.config.ts`:
   - Remove `ignoreBuildErrors: true`
   - Remove `ignoreDuringBuilds: true`
5. Run `npm run build` again - should pass

**✅ Check:** `npm run build` completes without errors

---

## ⚡ **STEP 6: Remove Debug Logs (15 min)**

Search for and remove these debug log blocks:

Files to check:
- `src/app/auth/page.tsx` (lines 225-227, 238-240, 245-247, 261-263, 265-267, 275-277)
- `src/lib/supabase/server.ts` (lines 8-12, 21-25)
- `src/components/app/AppFeed.tsx` (line 47-49)
- Any other files with `fetch('http://127.0.0.1:7243` pattern

**✅ Check:** No debug logs in production code

---

## ⚡ **STEP 7: Deploy & Test (1-2 hours)**

1. **Deploy to Vercel:**
   ```bash
   git add .
   git commit -m "Production ready"
   git push
   ```

2. **Test Critical Flows:**
   - [ ] Sign up new user
   - [ ] Sign in
   - [ ] Create free parlay
   - [ ] Unlock free parlay
   - [ ] Add balance (test mode)
   - [ ] Unlock paid parlay with balance
   - [ ] Check transaction history
   - [ ] View creator dashboard
   - [ ] Check webhook events in Stripe dashboard

3. **Monitor:**
   - [ ] Check Vercel logs for errors
   - [ ] Check Stripe webhook logs
   - [ ] Verify cron job runs (check logs)
   - [ ] Test settlement manually

**✅ Check:** All critical flows work end-to-end

---

## 🎯 **PRIORITY ORDER**

1. **Environment Variables** (CRITICAL - app won't work without)
2. **RLS Migration** (CRITICAL - security issue)
3. **Stripe Webhook** (CRITICAL - payments won't process)
4. **Vercel Cron** (IMPORTANT - settlement won't run automatically)
5. **TypeScript Errors** (IMPORTANT - build might fail)
6. **Debug Logs** (NICE TO HAVE - cleanup)
7. **Testing** (MANDATORY - verify everything works)

---

## 🚨 **IF SOMETHING BREAKS**

### Build Fails
- Check Vercel build logs
- Verify all env vars are set
- Check TypeScript errors locally

### Webhooks Not Working
- Check Stripe webhook logs
- Verify `STRIPE_WEBHOOK_SECRET` matches
- Check endpoint URL is correct

### RLS Blocking Queries
- Verify service role client is used for system operations
- Check RLS policies are correct
- Test with service role key in Supabase SQL editor

### Payments Not Processing
- Check Stripe dashboard for payment intents
- Verify webhook is receiving events
- Check server logs for errors

---

## ✅ **READY TO LAUNCH WHEN:**

- [x] All environment variables set
- [x] RLS migration applied
- [x] Stripe webhook configured
- [x] Vercel Cron configured
- [x] Build passes
- [x] Critical flows tested
- [x] No critical errors in logs

**YOU'RE READY! 🚀**
