# Use the official Node.js 20 image as the base image
FROM node:20.15.0-slim

# Set working directory
WORKDIR /app

# Copy all except files/dirs defined in .dockerignore
COPY . .

# Install dependencies
RUN npm install

# Command to run the application
CMD ["node", "src/index.js"]