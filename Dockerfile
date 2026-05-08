# Stage 1: Build the SvelteKit app
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: Production runtime
FROM node:22-alpine AS runner

WORKDIR /app

# Copy built output and production dependencies
COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# SvelteKit adapter-node outputs to the build directory
COPY --from=builder /app/build ./build
COPY --from=builder /app/package.json ./

# Wiki content directory (mounted as volume)
VOLUME /opt/data/wiki

ENV NODE_ENV=production
ENV WIKI_DIR=/opt/data/wiki
ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000

CMD ["node", "build"]