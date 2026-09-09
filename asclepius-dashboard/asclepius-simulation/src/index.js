const http = require('http');
const amqp = require('amqplib');

let clients = [];

// Create a simple HTTP server (no HTTP/2, no SSL for now)
const server = http.createServer((req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.url === '/') {
    // Set up SSE connection
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });

    // Send initial connection message
    res.write('event: connected\n');
    res.write(`data: ${JSON.stringify({ message: 'SSE connected successfully' })}\n\n`);

    // Keep track of client
    const clientId = Date.now();
    clients.push({ id: clientId, stream: res });
    console.log(`Client connected: ${clientId}. Total clients: ${clients.length}`);

    // Clean up on connection close
    req.on('close', () => {
      clients = clients.filter(client => client.id !== clientId);
      console.log(`Client disconnected: ${clientId}. Remaining clients: ${clients.length}`);
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

// Start the RabbitMQ consumer
async function startRabbitMQConsumer() {
  try {
    const connection = await amqp.connect('amqp://localhost');
    const channel = await connection.createChannel();

    const EXCHANGE_NAME = 'terumo.dashboard';
    const QUEUES = ['terumo.dashboard.A', 'terumo.dashboard.B', 'terumo.dashboard.C'];

    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });

    for (const queue of QUEUES) {
      await channel.assertQueue(queue, { durable: true });
      await channel.bindQueue(queue, EXCHANGE_NAME, `dashboard.${queue.split('.')[2]}.#`);

      channel.consume(queue, (msg) => {
        if (msg) {
          const routingKey = msg.fields.routingKey;
          const content = msg.content.toString();
          console.log(`[x] Received '${routingKey}': ${content}`);

          try {
            // Parse to verify it's valid JSON
            JSON.parse(content);
            
            // Send to all connected clients
            const clientCount = clients.length;
            console.log(`Broadcasting to ${clientCount} clients`);
            
            clients.forEach(client => {
              client.stream.write(`event: patientUpdate\n`);
              client.stream.write(`data: ${content}\n\n`);
            });
          } catch (error) {
            console.error('Invalid JSON received:', error);
          }

          channel.ack(msg);
        }
      }, { noAck: false });
    }

    console.log('RabbitMQ consumer started. Waiting for messages...');
  } catch (error) {
    console.error('RabbitMQ Consumer Error:', error);
  }
}

// Start the server and consumer
server.listen(4000, () => {
  console.log('SSE server running on http://localhost:4000');
  startRabbitMQConsumer();
});