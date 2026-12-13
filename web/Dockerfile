FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Sign-in settings (public by design; supplied by the deployer, never committed). Unset = no sign-in.
ARG SUPABASE_URL=""
ARG NEXT_PUBLIC_AUTH_HUB_ANON_KEY=""
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID=""
ARG NEXT_PUBLIC_AUTH_HUB_URL=""
ENV NEXT_TELEMETRY_DISABLED=1 SUPABASE_URL=$SUPABASE_URL NEXT_PUBLIC_AUTH_HUB_ANON_KEY=$NEXT_PUBLIC_AUTH_HUB_ANON_KEY \
    NEXT_PUBLIC_GOOGLE_CLIENT_ID=$NEXT_PUBLIC_GOOGLE_CLIENT_ID NEXT_PUBLIC_AUTH_HUB_URL=$NEXT_PUBLIC_AUTH_HUB_URL
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/data ./data
COPY --from=build --chown=node:node /app/VERSION ./VERSION
USER node
EXPOSE 3000
CMD ["node", "server.js"]
