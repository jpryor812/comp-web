# AI Market News Setup Guide

This guide will help you set up the AI-powered market news feature that provides daily market summaries at 8:00 AM EST and 4:30 PM EST.

## Prerequisites

1. **Perplexity API Key** (for Sonar model with real-time search)
2. **Database access** (Supabase)
3. **Deployment platform** (Vercel recommended)

## Step 1: Get Required API Key

### Perplexity API Key
1. Go to [Perplexity API](https://www.perplexity.ai/settings/api)
2. Create an account or sign in
3. Generate a new API key
4. Copy the key for later use

Note: Perplexity's Sonar models have built-in real-time search capabilities, so no separate search API is needed.

## Step 2: Set Up Environment Variables

Create a `.env.local` file in your project root with:

```env
# Perplexity API Key for Sonar model
PERPLEXITY_API_KEY=your_perplexity_api_key_here

# Cron Job Secret (generate a random string)
CRON_SECRET=your_random_secret_string_here

# Your app URL (for production)
NEXTAUTH_URL=https://your-domain.com

# Existing Supabase keys
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## Step 3: Set Up Database

Run the SQL script to create the required table:

```bash
# Apply the database schema
psql -f create_market_summaries_table.sql your_database_url
```

Or run the SQL directly in your Supabase dashboard.

## Step 4: Test the Implementation

### Manual Testing
You can manually test the market summary generation:

```bash
# Test morning summary
curl -X POST http://localhost:3000/api/cron/market-summaries \
  -H "Content-Type: application/json" \
  -d '{"type": "morning", "force": true}'

# Test evening summary
curl -X POST http://localhost:3000/api/cron/market-summaries \
  -H "Content-Type: application/json" \
  -d '{"type": "evening", "force": true}'
```

### Check the Dashboard
After generating summaries, visit your dashboard at `/dashboard` to see the market news section.

## Step 5: Set Up Automated Scheduling

### Option A: Vercel Cron Jobs (Recommended)

If you're deploying on Vercel, create a `vercel.json` file in your project root:

```json
{
  "crons": [
    {
      "path": "/api/cron/market-summaries",
      "schedule": "0 8 * * 1-5"
    },
    {
      "path": "/api/cron/market-summaries", 
      "schedule": "30 16 * * 1-5"
    }
  ]
}
```

This will trigger the cron job:
- At 8:00 AM EST (0 8) Monday through Friday (1-5) for pre-market news
- At 4:30 PM EST (30 16) Monday through Friday (1-5) for market close summary

### Option B: External Cron Service

If not using Vercel, you can use services like:

1. **Cron-job.org** (free)
2. **EasyCron** (free tier)
3. **AWS EventBridge** (paid)

Set up two scheduled requests:
- **Morning**: GET `https://your-domain.com/api/cron/market-summaries` at 8:00 AM EST
- **Evening**: GET `https://your-domain.com/api/cron/market-summaries` at 4:30 PM EST

Include the authorization header:
```
Authorization: Bearer your_cron_secret_here
```

### Option C: Server-Side Cron Job

If you're self-hosting, add to your server's crontab:

```bash
# Edit crontab
crontab -e

# Add these lines (adjust timezone as needed)
0 8 * * 1-5 curl -H "Authorization: Bearer your_cron_secret" https://your-domain.com/api/cron/market-summaries
30 16 * * 1-5 curl -H "Authorization: Bearer your_cron_secret" https://your-domain.com/api/cron/market-summaries
```

## Step 6: Deploy and Monitor

1. **Deploy your application** to your preferred platform
2. **Set environment variables** in your deployment platform
3. **Test the cron jobs** work as expected
4. **Monitor logs** for any errors

## Customization Options

### Adjust Market Hours
Edit the time logic in:
- `components/MarketNewsSection.tsx` (display logic)
- `app/api/cron/market-summaries/route.ts` (generation timing)

### Change AI Model
You can switch to different Perplexity models in `app/api/market-summaries/generate/route.ts`:

```typescript
model: 'llama-3.1-sonar-large-128k-online', // Current model
// Or try: 'llama-3.1-sonar-small-128k-online' for faster/cheaper responses
```

### Change AI Prompts
Modify the prompts in the `generateMarketSummary` function to customize the output format and content. Since Perplexity's Sonar models have real-time search, you can ask for specific types of information directly.

## Troubleshooting

### Common Issues

1. **API Key Errors**: Ensure the Perplexity API key is correctly set in environment variables
2. **Database Errors**: Check that the `market_summaries` table exists and has correct permissions
3. **Cron Job Not Triggering**: Verify the cron secret and URL are correct
4. **News Not Loading**: Check Perplexity API quota and key validity

### Debugging

Enable debug logging by adding to your API routes:

```typescript
console.log('Debug info:', { variable: value });
```

### Cost Considerations

- **Perplexity**: ~$0.005-0.02 per summary with Sonar model (2 per day = ~$0.30-1.20/month)
- **No additional search API costs** (Sonar model includes real-time search)
- **Total**: Approximately $0.30-1.20/month (significantly cheaper than previous setup)

## Support

If you encounter issues:
1. Check the browser console for errors
2. Review server logs
3. Verify all environment variables are set
4. Test API endpoints manually

The market news feature is now ready to provide your students with AI-powered daily market insights! 