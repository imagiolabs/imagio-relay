# LOCAL DRAFT — minimal image for Glama's Dockerfile introspection check.
FROM node:20-alpine
WORKDIR /app
COPY package.json server.mjs ./
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "server.mjs"]
