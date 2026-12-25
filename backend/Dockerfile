# Etape 1 : dependances de production
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Etape 2 : execution, utilisateur non root
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY package.json app.js server.js swagger.js ./
COPY controllers ./controllers
COPY middlewares ./middlewares
COPY models ./models
COPY routes ./routes
COPY scripts ./scripts
COPY utils ./utils
COPY validators ./validators
RUN mkdir -p uploads/reports && chown -R node:node uploads
# Corrige les paquets Alpine et retire npm, inutile a l'execution (failles signalees par Trivy)
RUN apk upgrade --no-cache && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
USER node
EXPOSE 5000
HEALTHCHECK --interval=10s --timeout=3s --retries=5 --start-period=10s \
  CMD wget -qO- http://127.0.0.1:5000/health || exit 1
CMD ["node", "server.js"]