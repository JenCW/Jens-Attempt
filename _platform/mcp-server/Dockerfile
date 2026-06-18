# syntax=docker/dockerfile:1

FROM node:20-bookworm-slim

WORKDIR /app

# Install dependencies first for better layer caching
COPY _platform/mcp-server/package.json _platform/mcp-server/package-lock.json ./_platform/mcp-server/
RUN npm ci --prefix ./_platform/mcp-server --omit=dev

# Copy repo (minus .dockerignore) so MCPs + directives are available at runtime
COPY . .

# Drop privileges — the official node image ships a non-root `node` user
RUN chown -R node:node /app
USER node

ENV PORT=4000
ENV PROJECT_ROOT=/app

EXPOSE 4000

CMD ["node", "_platform/mcp-server/index.js"]
