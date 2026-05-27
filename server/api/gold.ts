import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
    console.error("CRITICAL CONFIG ERROR: REDIS_URL environment variable is missing!");
}

// Resilient Redis instance config that won't block server initialization
const redis = new Redis(redisUrl as string, {
    maxRetriesPerRequest: 3,
    connectTimeout: 5000,
    lazyConnect: true
});

const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;

export default defineEventHandler(async (event) => {
    // Handle root/healthcheck paths directly to satisfy the deployment engine
    if (event.path === '/' || event.path === '/api/gold?health=true') {
        return { status: 'healthy', timestamp: Date.now() };
    }

    try {
        const now = Date.now();

        const [cachedPrice, lastUpdatedStr] = await Promise.all([
            redis.get('Gold-price'),
            redis.get('Last-Updated')
        ]);

        const lastUpdated = lastUpdatedStr ? parseInt(lastUpdatedStr, 10) : 0;

        if (!cachedPrice || (now - lastUpdated) > EIGHT_HOURS_MS) {
            const response = await fetch('https://www.goldapi.io/api/XAU/INR', {
                headers: { 'x-access-token': process.env.GOLD_API_KEY as string }
            });

            if (!response.ok) throw new Error(`External API returned status: ${response.status}`);

            const data = await response.json();
            const pricePerGram = (data.price / 31.1034768).toFixed(2);

            await Promise.all([
                redis.set('Gold-price', pricePerGram),
                redis.set('Last-Updated', now.toString())
            ]);

            return { price: parseFloat(pricePerGram), lastUpdated: now, status: 'refreshed' };
        }

        return { price: parseFloat(cachedPrice), lastUpdated: lastUpdated, status: 'cached' };
    } catch (error: any) {
        console.error('Gold API Runtime Error:', error?.message || error);
        return { error: 'Failed to fetch price', details: error?.message || 'Unknown error' };
    }
});
