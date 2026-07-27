FROM docker:24.0.5-dind
RUN apk add --no-cache \
    nodejs npm \
    bash \
    redis \
    python3 \
    openjdk17 \
    git \
    g++ make

WORKDIR /appendonly

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

CMD sh -c "dockerd-entrypoint.sh & \
    sleep 5 && \
    docker run -dit --init --name redis -p 6379:6379 redis --appendonly yes && \
    docker run -dit --init --name cpp-runner -v /app/temp:/app -w /app gcc:latest tail -f /dev/null && \
    docker run -dit --init --name python-runner -v /app/temp:/app -w /app python:3.10-alpine tail -f /dev/null && \
    docker run -dit --init --name java-runner -v /app/temp:/app -w /app openjdk:17-alpine tail -f /dev/null && \
    docker run -dit --init --name node-runner -v /app/temp:/app -w /app node:18-alpine tail -f /dev/null && \
    node server.js"
