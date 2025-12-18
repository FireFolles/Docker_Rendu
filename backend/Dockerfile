FROM node:18-alpine AS base
WORKDIR /app
RUN chown -R node:node /app
USER node

FROM base AS development
COPY --chown=node:node package*.json ./
RUN npm ci
COPY --chown=node:node . .
ENV NODE_ENV=development
EXPOSE 3001
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 CMD wget -qO- http://127.0.0.1:3001/health || exit 1
CMD ["npm", "run", "dev"]

FROM base AS production-deps
COPY --chown=node:node package*.json ./
RUN npm ci --omit=dev

FROM base AS production
COPY --chown=node:node --from=production-deps /app/node_modules /app/node_modules
COPY --chown=node:node package*.json ./
COPY --chown=node:node src ./src
ENV NODE_ENV=production
EXPOSE 3001
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 CMD wget -qO- http://127.0.0.1:3001/health || exit 1
CMD ["node", "src/index.js"]
