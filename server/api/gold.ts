// server/api/gold.ts
import Redis from 'ioredis';

// Railway provides REDIS_URL. Node uses this natively.
const redis = new Redis(process.env.REDIS_URL as string);

const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;

export default defineEventHandler(async (event) => {
    try {
        const now = Date.now();

        // Using Promise.all for non-blocking I/O, vital for Node.js event loop performance
        const [cachedPrice, lastUpdatedStr] = await Promise.all([
            redis.get('Gold-price'),
            redis.get('Last-Updated')
        ]);

        const lastUpdated = lastUpdatedStr ? parseInt(lastUpdatedStr, 10) : 0;

        if (!cachedPrice || (now - lastUpdated) > EIGHT_HOURS_MS) {
            const response = await fetch('https://www.goldapi.io/api/XAU/INR', {
                headers: { 'x-access-token': process.env.GOLD_API_KEY as string }
            });

            if (!response.ok) throw new Error('API request failed');

            const data = await response.json();
            const pricePerGram = (data.price / 31.1034768).toFixed(2);

            await Promise.all([
                redis.set('Gold-price', pricePerGram),
                redis.set('Last-Updated', now.toString())
            ]);

            return { price: parseFloat(pricePerGram), lastUpdated: now, status: 'refreshed' };
        }

        return { price: parseFloat(cachedPrice), lastUpdated: lastUpdated, status: 'cached' };
    } catch (error) {
        console.error('Gold API Error:', error);
        return { error: 'Failed to fetch price' };
    }
});
