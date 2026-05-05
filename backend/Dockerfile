FROM node:20-alpine
WORKDIR /app

# Required to compile the better-sqlite3 native addon
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build && npm prune --production

RUN mkdir -p /app/data

ENV NODE_ENV=production
EXPOSE 3001
CMD ["node", "dist/main"]
