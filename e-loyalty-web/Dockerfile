# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including devDependencies)
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Build-time env (Nuxt inlines `env:` into the client bundle at build)
ARG API_URL
ARG API_URL_POOL
ARG LINE_LIFF_ID
ARG ENV
ENV API_URL=$API_URL \
    API_URL_POOL=$API_URL_POOL \
    LINE_LIFF_ID=$LINE_LIFF_ID \
    ENV=$ENV

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Create non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Create logs directory and set permissions
RUN mkdir -p /app/logs && chown -R appuser:appgroup /app/logs

# Copy built files from builder
COPY --from=builder /app/.nuxt ./.nuxt
COPY --from=builder /app/package*.json ./

# Install ALL dependencies (including devDependencies) in production
RUN npm install --legacy-peer-deps

# Copy application code
COPY . .

# Set proper permissions for node_modules and cache directories
RUN mkdir -p /app/node_modules/.cache && \
    chown -R appuser:appgroup /app/node_modules && \
    chown -R appuser:appgroup /app/.nuxt

# Switch to non-root user
USER appuser

# Set environment variables
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4502

# Expose port
EXPOSE 4502

# Start the application
CMD ["node", "node_modules/nuxt/bin/nuxt.js", "start"]
