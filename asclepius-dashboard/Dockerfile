# Base Image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package.json package-lock.json ./
RUN npm install

# Copy application files
COPY . .

# Expose Next.js default port
EXPOSE 5000

# Start the Next.js dashboard
CMD ["npm", "run", "dev"]
