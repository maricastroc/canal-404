FROM node:22-slim
WORKDIR /app
COPY app ./
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
EXPOSE 3000
USER node
CMD ["node", "server.js"]
