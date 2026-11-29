FROM node:22-alpine
WORKDIR /app
COPY index.html styles.css lesson.js matcher.js voice.js lab.js app.js server.js ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
