FROM docker.io/node:26.15.1-alpine3.25 AS base

# The pages are the same for every processor: built once, on the builder's own.
FROM --platform=$BUILDPLATFORM base AS build
WORKDIR /build
# The image of Node 26 has no yarn.
RUN npm install --global yarn@1.22.22
COPY ./server/package.json ./server/yarn.lock /server/
RUN yarn --cwd /server install --frozen-lockfile --production
COPY package.json yarn.lock /build/
RUN yarn install --frozen-lockfile
COPY tailwind.config.js /build/
COPY ./src/ /build/src/
COPY ./public/ /build/public/
RUN yarn build

FROM base AS run
WORKDIR /app
ENV NODE_ENV=production PATH=/app/node_modules/.bin:$PATH

RUN apk add --no-cache bash

COPY --from=build /server/node_modules/ /app/node_modules/
COPY --from=build /build/build/ /app/build/
COPY ./probes /app/probes/
COPY ./docker-entrypoint /docker-entrypoint/
COPY ./docker-entrypoint.sh /docker-entrypoint/
RUN chmod +x /docker-entrypoint/docker-entrypoint.sh
COPY ./package.json /app/

EXPOSE 3000/tcp

ENTRYPOINT ["/docker-entrypoint/docker-entrypoint.sh"]
CMD ["serve", "-s", "build"]
