# The Recall API for Cloud Run (role: api — prefetch stays off by design).
#
# Two stages so the image ships without the TypeScript compiler or dev
# dependencies. `slim` rather than `alpine`: argon2 ships prebuilt bindings
# for glibc, and alpine's musl would force a native compile on every build.

FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist

# Cloud Run injects PORT; env.ts reads it. Uploads land in .cache/uploads
# under cwd — tmpfs on Cloud Run, which is why the service runs with 1GiB.
EXPOSE 8080
CMD ["node", "dist/server.js"]
