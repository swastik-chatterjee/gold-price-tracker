import Redis from 'ioredis';

// Automatically parses host, port, password, and SSL/TLS from your REDIS_URL
const redis = new Redis(process.env.REDIS_URL as string);

const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;

export default defineEventHandler(async (event) => {
    try {
        const now = Date.now();

        // Perform concurrent Redis lookups for speed
        const [cachedPrice, lastUpdatedStr] = await Promise.all([
            redis.get('Gold-price'),
            redis.get('Last-Updated')
        ]);

        const lastUpdated = lastUpdatedStr ? parseInt(lastUpdatedStr, 10) : 0;

        // Cache logic: 8-hour window
        if (!cachedPrice || (now - lastUpdated) > EIGHT_HOURS_MS) {

            const response = await fetch('https://www.goldapi.io/api/XAU/INR', {
                headers: {
                    'x-access-token': process.env.GOLD_API_KEY as string
                }
            });

            if (!response.ok) {
                throw createError({ statusCode: 502, statusMessage: 'GoldAPI unreachable' });
            }

            const data = await response.json();

            // Convert Ounce to Gram (1 Troy Ounce = 31.1034768 grams)
            const pricePerGram = (data.price / 31.1034768).toFixed(2);

            // Persist in Redis
            await Promise.all([
                redis.set('Gold-price', pricePerGram),
                redis.set('Last-Updated', now.toString())
            ]);

            return {
                price: parseFloat(pricePerGram),
                lastUpdated: now,
                status: 'refreshed'
            };
        }

        return {
            price: parseFloat(cachedPrice),
            lastUpdated: lastUpdated,
            status: 'cached'
        };

    } catch (error) {
        console.error('Gold API/Redis error:', error);
        throw createError({
            statusCode: 500,
            statusMessage: 'Internal Server Error'
        });
    }
});
