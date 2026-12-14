# Stage 1: Build React SPA
FROM node:22-bookworm-slim AS client-builder
WORKDIR /app

ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

COPY package.json ./
COPY client/package*.json ./client/
RUN npm --prefix client ci

COPY shared ./shared
COPY client ./client
RUN npm --prefix client run build

# Stage 2: Install Server Production Dependencies & Generate Prisma Client
FROM node:22-bookworm-slim AS server-builder
WORKDIR /app

RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json ./
COPY server/package*.json ./server/
RUN npm --prefix server ci --omit=dev

COPY server/prisma ./server/prisma
RUN npm --prefix server run prisma:generate

# Stage 3: Production Runtime Image
FROM node:22-bookworm-slim AS production
WORKDIR /app

RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV PORT=5000

COPY package.json ./
COPY shared ./shared
COPY server/package*.json ./server/
COPY server/prisma ./server/prisma
COPY server/src ./server/src
COPY --from=server-builder /app/server/node_modules ./server/node_modules
COPY --from=client-builder /app/client/dist ./client/dist

RUN mkdir -p /app/server/public/uploads \
  && chown -R node:node /app

USER node
EXPOSE 5000

CMD ["node", "server/src/server.js"]
