// Project B's index.js File

const express = require('express');
const http = require('http');
const cors = require('cors');
const amqp = require('amqplib');
const bodyParser = require('body-parser');

// Create express app
const app = express();
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(bodyParser.json());

// Store references to SSE clients and RabbitMQ channel
let sseClients = [];
let rabbitMQChannel = null;

// Constants
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';
const EXCHANGE_NAME = 'terumo.dashboard';
const API_PORT = process.env.API_PORT || 4000;

// Available dashboards for quick reference
const AVAILABLE_DASHBOARDS = ['A', 'B', 'C'];

// Setup API endpoints for health check
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Asclepius Simulation Server',
    rabbitmq_status: rabbitMQChannel ? 'connected' : 'disconnected'
  });
});

// SSE endpoint for dashboard connections
app.get('/', (req, res) => {
  console.log('New SSE connection');
  
  // Set headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  // Send initial connection message
  res.write('event: connected\n');
  res.write(`data: ${JSON.stringify({ message: 'SSE connected successfully' })}\n\n`);
  
  // Add client to active connections
  const clientId = Date.now();
  const newClient = { id: clientId, res };
  sseClients.push(newClient);
  console.log(`Client connected: ${clientId}. Total clients: ${sseClients.length}`);
  
  // Remove client when connection closes
  req.on('close', () => {
    sseClients = sseClients.filter(client => client.id !== clientId);
    console.log(`Client disconnected: ${clientId}. Remaining clients: ${sseClients.length}`);
  });
});

// API endpoint to receive data via POST requests (for Postman)
app.post('/api/dashboard/:dashboardName/bed/:bedNo', async (req, res) => {
  try {
    if (!rabbitMQChannel) {
      return res.status(503).json({ error: 'RabbitMQ connection not established' });
    }

    const { dashboardName, bedNo } = req.params;
    
    // Validate dashboard name
    if (!AVAILABLE_DASHBOARDS.includes(dashboardName)) {
      return res.status(400).json({ 
        error: `Invalid dashboard name. Available options: ${AVAILABLE_DASHBOARDS.join(', ')}` 
      });
    }
    
    const jsonData = req.body;
    
    // Add required fields if not present
    jsonData.dashboardName = dashboardName;
    jsonData.bedNo = bedNo;
    jsonData.deviceName = jsonData.deviceName || 'terumo';
    jsonData.time = jsonData.time || new Date().toISOString();

    // Construct routing key
    const routingKey = `dashboard.${dashboardName}.bed.${bedNo}`;

    // Publish to RabbitMQ
    rabbitMQChannel.publish(
      EXCHANGE_NAME, 
      routingKey, 
      Buffer.from(JSON.stringify(jsonData))
    );

    console.log(`[API] Published message to routing key '${routingKey}'`);
    res.status(200).json({ 
      success: true, 
      message: `Data sent to ${routingKey}`, 
      routingKey,
      data: jsonData
    });
  } catch (error) {
    console.error('Error handling POST request:', error);
    res.status(500).json({ error: 'Failed to process request', details: error.message });
  }
});

// API endpoint to list available dashboards
app.get('/api/dashboards', (req, res) => {
  res.status(200).json({
    available_dashboards: AVAILABLE_DASHBOARDS,
    usage: 'Send POST requests to /api/dashboard/{dashboardName}/bed/{bedNo}',
    rabbitmq_status: rabbitMQChannel ? 'connected' : 'disconnected'
  });
});

// Helper endpoint to send test data - useful for quick testing
app.get('/api/test-data/:dashboardName/:bedNo', async (req, res) => {
  try {
    if (!rabbitMQChannel) {
      return res.status(503).json({ error: 'RabbitMQ connection not established' });
    }

    const { dashboardName, bedNo } = req.params;
    
    // Validate dashboard name
    if (!AVAILABLE_DASHBOARDS.includes(dashboardName)) {
      return res.status(400).json({ 
        error: `Invalid dashboard name. Available options: ${AVAILABLE_DASHBOARDS.join(', ')}` 
      });
    }

    // Sample test data
    const testData = {
      "deviceName": "terumo",
      "dashboardName": dashboardName,
      "bedNo": bedNo,
      "deviceId": "test-" + Date.now(),
      "time": new Date().toISOString(),
      "medicalNo": "00-04-97-91",
      "patient_name": "TEST PATIENT",
      "gender": "male",
      "age": 45,
      "doctor_name": "DR. TEST DOCTOR",
      "service_unit_code": "ANN",
      "service_unit_name": "ANNA",
      "room_code": "ANN101",
      "room_name": "ANNA 101",
      "bed": `AN101-${bedNo}`,
      "vital_signs": {
        "bp": "120/80",
        "map": "93.33",
        "hr": "72",
        "rr": "18",
        "spo2": "98"
      },
      "ews": false,
      "dnr": false,
      "alergy": true,
      "fallrisk": false,
      "progress_bar": [
        {
          "pump_device_serial_number": "2302010099",
          "medicine": "Saline (0.9%)",
          "dose_rate": 10.0,
          "dose_rate_unit": "mL",
          "infused_progress_bar": {
            "remaining_volume": 45.5,
            "infused_amount": 4.5,
            "amount_unit": "mL",
            "progress_percentage": 9.0
          }
        }
      ],
      "list_alert": []
    };

    // Construct routing key
    const routingKey = `dashboard.${dashboardName}.bed.${bedNo}`;

    // Publish to RabbitMQ
    rabbitMQChannel.publish(
      EXCHANGE_NAME, 
      routingKey, 
      Buffer.from(JSON.stringify(testData))
    );

    console.log(`[API] Published test message to routing key '${routingKey}'`);
    res.status(200).json({ 
      success: true, 
      message: `Test data sent to ${routingKey}`, 
      routingKey,
      data: testData
    });
  } catch (error) {
    console.error('Error sending test data:', error);
    res.status(500).json({ error: 'Failed to send test data', details: error.message });
  }
});

// RabbitMQ setup and consumer
async function setupRabbitMQ() {
  try {
    console.log(`Connecting to RabbitMQ at ${RABBITMQ_URL}...`);
    
    const connection = await amqp.connect(RABBITMQ_URL);
    console.log('RabbitMQ connection established');
    
    connection.on('error', (err) => {
      console.error('RabbitMQ connection error:', err);
      rabbitMQChannel = null;
      setTimeout(setupRabbitMQ, 5000); // Try to reconnect after 5 seconds
    });
    
    const channel = await connection.createChannel();
    rabbitMQChannel = channel; // Store for later use
    
    // Setup exchange
    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });
    console.log(`RabbitMQ exchange '${EXCHANGE_NAME}' asserted`);
    
    // Setup queues and bindings for each dashboard
    const QUEUES = AVAILABLE_DASHBOARDS.map(dash => `terumo.dashboard.${dash}`);
    
    for (const queue of QUEUES) {
      const dashboardName = queue.split('.')[2]; // Extract A, B, C
      await channel.assertQueue(queue, { durable: true });
      
      // Bind queue to routing pattern for this dashboard
      const bindingPattern = `dashboard.${dashboardName}.#`;
      await channel.bindQueue(queue, EXCHANGE_NAME, bindingPattern);
      console.log(`Queue '${queue}' bound to exchange with pattern '${bindingPattern}'`);
      
      // Set up consumer for this queue
      channel.consume(queue, (msg) => {
        if (msg) {
          const routingKey = msg.fields.routingKey;
          const content = msg.content.toString();
          console.log(`[x] Received message on '${routingKey}'`);
          
          // Forward message to all connected SSE clients
          sseClients.forEach(client => {
            try {
              client.res.write(`data: ${content}\n\n`);
            } catch (err) {
              console.error('Error sending to SSE client:', err);
            }
          });
          
          channel.ack(msg);
        }
      }, { noAck: false });
      
      console.log(`Consumer set up for queue '${queue}'`);
    }
    
    console.log('RabbitMQ setup complete');
  } catch (error) {
    console.error('Failed to setup RabbitMQ:', error);
    console.log('Retrying in 5 seconds...');
    rabbitMQChannel = null;
    setTimeout(setupRabbitMQ, 5000);
  }
}

// Start the server
const server = http.createServer(app);
server.listen(API_PORT, () => {
  console.log(`Server running on port ${API_PORT}`);
  setupRabbitMQ(); // Connect to RabbitMQ after server starts
});

// Handle termination
process.on('SIGINT', async () => {
  console.log('Shutting down...');
  if (rabbitMQChannel) {
    await rabbitMQChannel.close();
  }
  process.exit(0);
});