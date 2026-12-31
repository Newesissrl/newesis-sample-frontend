# The pages are the same for every processor: built once, on the builder's own.
FROM --platform=$BUILDPLATFORM docker.io/node:26.15.1-alpine3.25 AS build
WORKDIR /build
# The image of Node 26 has no yarn.
RUN npm install --global yarn@1.22.22
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY tailwind.config.js ./
COPY ./src/ ./src/
COPY ./public/ ./public/
RUN GENERATE_SOURCEMAP=false yarn build

# Only Alpine, its nginx and the pages: no Node. Runs as user 101.
FROM docker.io/alpine:3.25.1 AS run
RUN apk upgrade --no-cache && apk add --no-cache nginx
COPY ./nginx.conf /etc/nginx/nginx.conf
COPY --chmod=755 ./docker-entrypoint.sh /docker-entrypoint.sh
COPY --from=build /build/build/ /app/build/

USER 101:101
EXPOSE 3000/tcp

ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["nginx", "-e", "/dev/stderr", "-g", "daemon off;"]
