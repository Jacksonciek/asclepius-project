const express = require('express');
const http = require('http');
const fs = require('fs');
const cors = require('cors');
const amqp = require('amqplib');
const app = express();

// RabbitMQ connection settings
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost';
const EXCHANGE_NAME = 'terumo.dashboard';
const EXCHANGE_TYPE = 'topic';

// Store patients by bed
const patientsByBed = new Map();

// HTTP/2 SSE setup
let clientsHTTP2 = [];
const serverOptions = (() => {
  if (process.env.NODE_ENV === 'production') {
    try {
      return {
        key: fs.readFileSync('/app/cert/private-key.pem'),
        cert: fs.readFileSync('/app/cert/certificate.pem')
      };
    } catch (err) {
      console.error('SSL certificates not found, falling back to HTTP');
      return {};
    }
  }
  return {}; // Empty options for HTTP in development
})();

// Initialize RabbitMQ connection
async function initRabbitMQ() {
  try {
    const connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();
    
    // Assert the exchange
    await channel.assertExchange(EXCHANGE_NAME, EXCHANGE_TYPE, { durable: false });
    
    // Create queues for each monitoring screen (A, B, C)
    const queues = ['A', 'B', 'C'];
    
    for (const queue of queues) {
      const queueName = `terumo.dashboard.${queue}`;
      const routingKey = `dashboard.${queue}.#`;
      
      // Assert queue
      await channel.assertQueue(queueName, { durable: false });
      
      // Bind queue to exchange
      await channel.bindQueue(queueName, EXCHANGE_NAME, routingKey);
      
      // Consume messages
      await channel.consume(queueName, (msg) => {
        if (msg !== null) {
          try {
            const message = JSON.parse(msg.content.toString());
            const routingKey = msg.fields.routingKey;
            
            // Extract bed number from routing key (e.g., dashboard.A.bed.1)
            const bedNumber = routingKey.split('.')[3];
            const screenId = routingKey.split('.')[1];
            
            // Store patient data by bed
            patientsByBed.set(`${screenId}.${bedNumber}`, message);
            
            // Send update to all connected clients
            broadcastUpdate({
              ...message,
              screenId,
              bed: bedNumber
            });
            
            channel.ack(msg);
          } catch (err) {
            console.error('Error processing message:', err);
            channel.nack(msg);
          }
        }
      }, { noAck: false });
    }
    
    console.log('RabbitMQ connected and consumers set up');
  } catch (err) {
    console.error('Failed to connect to RabbitMQ:', err);
    setTimeout(initRabbitMQ, 5000); // Retry after 5 seconds
  }
}

// Broadcast updates to all connected clients
function broadcastUpdate(patientData) {
  if (clientsHTTP2.length > 0) {
    console.log(`Broadcasting update for ${patientData.patient_name} on bed ${patientData.bed}`);
    clientsHTTP2.forEach(client => {
      try {
        client.stream.write(`event: patientUpdate\n`);
        client.stream.write(`data: ${JSON.stringify(patientData)}\n\n`);
      } catch (err) {
        console.error(`Error sending to client: ${err.message}`);
        // Remove disconnected client
        clientsHTTP2 = clientsHTTP2.filter(c => c.id !== client.id);
      }
    });
  }
}

// HTTP/2 Server
const server = http.createServer(serverOptions, (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5000');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  if (req.url === '/') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    
    res.write('retry: 10000\n');
    res.write('event: connected\n');
    res.write(`data: ${JSON.stringify({ message: 'SSE connected successfully' })}\n\n`);
    
    const clientId = Date.now();
    clientsHTTP2.push({ id: clientId, stream: res });
    console.log(`Client connected: ${clientId}. Total clients: ${clientsHTTP2.length}`);
    
    // Send initial data if available
    if (patientsByBed.size > 0) {
      patientsByBed.forEach((patient, bed) => {
        try {
          res.write(`event: patientUpdate\n`);
          res.write(`data: ${JSON.stringify(patient)}\n\n`);
        } catch (err) {
          console.error(`Error sending initial data to client: ${err.message}`);
        }
      });
    }
    
    req.on('close', () => {
      clientsHTTP2 = clientsHTTP2.filter(client => client.id !== clientId);
      console.log(`Client disconnected: ${clientId}. Remaining clients: ${clientsHTTP2.length}`);
    });
    
    req.on('error', (err) => {
      console.error('Request error:', err);
      clientsHTTP2 = clientsHTTP2.filter(client => client.id !== clientId);
    });
    
    res.on('error', (err) => {
      console.error('Response error:', err);
      clientsHTTP2 = clientsHTTP2.filter(client => client.id !== clientId);
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

// HTTP/1.1 Server for fallback
app.use(cors({
  origin: 'http://localhost:5000',
  methods: ['GET', 'POST', 'OPTIONS'],
  credentials: true
}));

app.get('/', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  
  res.write('retry: 10000\n');
  res.write('event: connected\n');
  res.write(`data: ${JSON.stringify({ message: 'SSE connected successfully (HTTP/1.1)' })}\n\n`);
  
  const clientId = Date.now();
  clientsHTTP2.push({ id: clientId, stream: res });
  console.log(`HTTP/1.1 Client connected: ${clientId}. Total clients: ${clientsHTTP2.length}`);
  
  res.on('close', () => {
    clientsHTTP2 = clientsHTTP2.filter(client => client.id !== clientId);
    console.log(`HTTP/1.1 Client disconnected: ${clientId}. Remaining clients: ${clientsHTTP2.length}`);
  });
  
  res.on('error', (err) => {
    console.error('Response error:', err);
    clientsHTTP2 = clientsHTTP2.filter(client => client.id !== clientId);
  });
});

// Start servers and RabbitMQ connection
const PORT = process.env.SERVICE_PORT || 4000;
const HTTP_PORT = process.env.HTTP_PORT || 4001;

server.listen(PORT, () => {
  console.log(`HTTP/2 server listening on port ${PORT} (SSL)`);
  initRabbitMQ();
});

app.listen(HTTP_PORT, () => {
  console.log(`HTTP/1.1 server listening on port ${HTTP_PORT}`);
});