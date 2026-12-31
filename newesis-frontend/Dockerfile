# The browser's part of socket.io is the only package of the site.
FROM --platform=$BUILDPLATFORM docker.io/node:26.15.1-alpine3.25 AS packages
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

# Only Alpine, its Node and the site: no npm. Runs as user 101 and writes nothing.
FROM docker.io/alpine:3.25.1 AS run
RUN apk upgrade --no-cache && apk add --no-cache nodejs
WORKDIR /app
COPY --from=packages \
  /build/node_modules/socket.io-client/dist/socket.io.esm.min.js \
  /build/node_modules/socket.io-client/LICENSE \
  ./node_modules/socket.io-client/dist/
COPY package.json ./
COPY public/ ./public/
COPY src/ ./src/

ENV NODE_ENV=production
USER 101:101
EXPOSE 3000/tcp

CMD ["node", "src/server.js"]
