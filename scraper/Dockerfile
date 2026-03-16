FROM oven/bun:latest as builder

WORKDIR /app

# Copy package files
COPY package.json bun.lockb* ./

# Install dependencies
RUN bun install --frozen-lockfile

# Copy source code
COPY . .

# Build application
RUN bun run build

# Production stage
FROM oven/bun:latest

WORKDIR /app

# Copy built application from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# Copy configuration files
COPY proxies.txt* ./
COPY userAgents.txt* ./

# Create non-root user
RUN useradd -m -u 1000 app && chown -R app:app /app
USER app

# Start scraper worker
CMD ["bun", "run", "start"]
