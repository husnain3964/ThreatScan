# Multi-stage Dockerfile for Next.js with Git & Semgrep support

FROM node:20-slim AS runner

WORKDIR /app

# Install Git, Python3, and Pip to install Semgrep
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

# Install Semgrep in a virtualenv or globally with break-system-packages
RUN pip3 install --break-system-packages semgrep

ENV NODE_ENV=production
ENV PORT=3000

# Copy dependency files
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev

# Copy project files
COPY . .

# Build Next.js
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]

