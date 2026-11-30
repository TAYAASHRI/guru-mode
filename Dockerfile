FROM node:22-alpine
WORKDIR /app
COPY index.html styles.css lesson.js matcher.js fractions.js water.js voice.js lab.js game.js app.js server.js ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
