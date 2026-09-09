// index.js
const express = require('express');
const http2 = require('http2');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const amqp = require('amqplib');

const app = express();
const keyPath = path.join(process.cwd(), 'cert', 'private-key.pem');
const certPath = path.join(process.cwd(), 'cert', 'certificate.pem');

if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
  console.error('Error: SSL certificate or key file missing!');
  process.exit(1);
}

const options = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
};


let clientsHTTP2 = [];
const server = http2.createServer(options, async (req, res) => {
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

// RabbitMQ Consumer
async function startRabbitMQConsumer() {
  try {
    const connection = await amqp.connect('amqp://localhost');
    const channel = await connection.createChannel();

    const EXCHANGE_NAME = 'terumo.dashboard';
    const QUEUES = ['terumo.dashboard.A', 'terumo.dashboard.B', 'terumo.dashboard.C'];

    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });

    for (const queue of QUEUES) {
      await channel.assertQueue(queue, { durable: true });
      await channel.bindQueue(queue, EXCHANGE_NAME, `${queue.split('.')[2]}.#`);

      channel.consume(queue, (msg) => {
        if (msg) {
          const routingKey = msg.fields.routingKey;
          const content = msg.content.toString();
          console.log(`[x] Received '${routingKey}': ${content}`);

          // Broadcast message to all connected SSE clients
          clientsHTTP2.forEach(client => {
            client.stream.write(`data: ${content}\n\n`);
          });

          channel.ack(msg);
        }
      }, { noAck: false });
    }

    console.log('Waiting for messages...');
  } catch (error) {
    console.error('RabbitMQ Consumer Error:', error);
  }
}

// Start RabbitMQ consumer
startRabbitMQConsumer();

server.listen(4000, () => {
  console.log('SSE server running on port 4000');
});
