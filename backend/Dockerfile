# ---- build stage ----
FROM node:20-alpine AS builder
WORKDIR /app

# Native addon for better-sqlite3 requires build tools
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build && npm prune --production

# ---- production stage ----
# Copy the already-compiled node_modules from builder — no need to reinstall
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

RUN mkdir -p /app/data

EXPOSE 3001
CMD ["node", "dist/main"]
