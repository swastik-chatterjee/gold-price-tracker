# Gold Price Tracker

A high-performance, modern gold price tracker built with **Nuxt 3**, **Bun**, and **Redis**. It tracks gold prices in INR, offering a fast, server-side cached experience to minimize API costs and latency.

## Features
* **Real-time Tracking:** Fetches current gold rates (via GoldAPI).
* **Performance:** Uses Redis caching to maintain a strict 8-hour data refresh cycle.
* **Slick UI:** Built with Tailwind CSS and a glassmorphic dark-mode design.
* **Cloud Ready:** Optimized for deployment on platforms like Railway.

## Prerequisites
* [Bun](https://bun.sh/) installed locally.
* A Redis instance (e.g., [Railway Redis](https://railway.app/)).
* A [GoldAPI.io](https://www.goldapi.io/) API key.

## Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/swastik-chatterjee/gold-price-tracker
   cd gold-price-tracker

    Install dependencies:
    Bash

    bun install

    Create a .env file in the root:
    Code snippet

    REDIS_URL="your_redis_connection_string"
    GOLD_API_KEY="your_goldapi_key"

Development

Run the development server:
Bash

bun run dev

Deployment

To deploy to production, build the project:
Bash

bun run build

Then start the server using:
Bash

node .output/server/index.mjs

License

This project is licensed under the MIT. See the LICENSE file for details.
