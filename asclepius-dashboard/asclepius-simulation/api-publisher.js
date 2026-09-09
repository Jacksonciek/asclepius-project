const express = require('express');
const amqp = require('amqplib');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// RabbitMQ configuration
const RABBITMQ_URL = 'amqp://localhost';
const EXCHANGE_NAME = 'terumo.dashboard';

// Global channel variable
let channel = null;
let connection = null;

// Connect to RabbitMQ and set up exchange
async function setupRabbitMQ() {
  try {
    connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();
    
    // Assert the exchange
    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });
    
    // Set up queues for different dashboards
    const dashboards = ['A', 'B', 'C'];
    for (const dashboard of dashboards) {
      const queueName = `terumo.dashboard.${dashboard}`;
      await channel.assertQueue(queueName, { durable: true });
      
      // Bind queue to exchange with appropriate routing pattern
      await channel.bindQueue(queueName, EXCHANGE_NAME, `dashboard.${dashboard}.#`);
      console.log(`Queue ${queueName} bound to exchange ${EXCHANGE_NAME}`);
    }
    
    console.log('RabbitMQ setup completed successfully');
  } catch (error) {
    console.error('Failed to connect to RabbitMQ:', error);
    process.exit(1);
  }
}

// Endpoint to publish message to RabbitMQ
app.post('/publish', async (req, res) => {
  try {
    if (!channel) {
      return res.status(500).json({ success: false, message: 'RabbitMQ connection not established' });
    }
    
    const data = req.body;
    
    // Validate required fields
    if (!data.deviceName || !data.dashboardName) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: deviceName or dashboardName'
      });
    }
    
    // Add timestamp if not provided
    if (!data.time) {
      data.time = new Date().toISOString();
    }
    
    // Create routing key based on dashboardName and bedNo
    const dashboardName = data.dashboardName;
    const bedNo = data.bedNo || '1';
    const routingKey = `dashboard.${dashboardName}.bed.${bedNo}`;
    
    // Publish message to exchange
    channel.publish(
      EXCHANGE_NAME,
      routingKey,
      Buffer.from(JSON.stringify(data))
    );
    
    console.log(`Published message to ${EXCHANGE_NAME} with routing key ${routingKey}`);
    
    res.status(200).json({
      success: true,
      message: 'Data published successfully',
      details: {
        exchange: EXCHANGE_NAME,
        routingKey: routingKey,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error publishing message:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to publish data',
      error: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    rabbitmqConnected: channel !== null,
    timestamp: new Date().toISOString()
  });
});

// Start the server
const PORT = process.env.PORT || 4001;
app.listen(PORT, async () => {
  console.log(`API server running on port ${PORT}`);
  await setupRabbitMQ();
});

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down...');
  if (channel) await channel.close();
  if (connection) await connection.close();
  process.exit(0);
});