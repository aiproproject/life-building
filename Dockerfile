FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

# Selective copy: the app is zero-dependency Node. Data lives under DATA_DIR
# (a mounted disk in production) - only the seeded content ships in the image.
COPY package.json ./
COPY server.js ./
COPY 404.html admin.html careers.html index.html project.html offer.html offers.html about.html ./
COPY admin.css assistant.css careers.css project.css styles.css theme.css ./
COPY admin.js app.js assistant.js careers.js project.js offer.js offers.js about.js site-header.js theme-boot.js theme.js motion.js ./
COPY manifest.webmanifest robots.txt sitemap.xml favicon.ico ./
COPY lib ./lib
COPY assets ./assets
COPY data/site-content.json ./data/site-content.json

# Run as an unprivileged user; the data dir must be writable by it.
RUN addgroup -S app && adduser -S app -G app \
  && mkdir -p /app/data \
  && chown -R app:app /app
USER app

ENV PORT=4173
EXPOSE 4173
CMD ["node", "server.js"]
