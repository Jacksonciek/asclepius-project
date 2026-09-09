//
// using Server-Sent Events (SSE) with HTTP/1.1 and HTTP/2 Server Push for real-time communication
// this app will listen to 2 servers: one using HTTP/1.1 (port 4001) and the other using HTTP/2 (port 4000).
// start the server:
//    - cd to this project root
//    - execute: 'node server/src/index.js'
//           or: 'npm start'
//

// require('dotenv').config();

// const amqp = require('amqplib/callback_api');
const express = require('express');
const http2 = require('http2');
const fs = require('fs');
const cors = require('cors');

const app = express();

// Load SSL/TLS certificates
const options = {
   key: fs.readFileSync(process.cwd() + '/cert/private-key.pem'),
   cert: fs.readFileSync(process.cwd() + '/cert/certificate.pem')
};

// Define allowed origins
// const allowedOrigins = process.env.ALLOWED_ORIGINS.split(',');
// app.use(cors({
//    origin: allowedOrigins,
//    methods: ['GET', 'POST'],
//    credentials: true
// }));
app.use(cors({
   origin: "*",   // allow all origins
   methods: ['GET', 'POST'],
   credentials: true
}));

const RABBITMQ_URL = process.env.RABBITMQ_URL;
const PREFIX = process.env.PREFIX;
const EXCHANGE_NAME = process.env.EXCHANGE_NAME;
const QUEUE_NAME = process.env.QUEUE_NAME;
const ROUTING_KEY = process.env.ROUTING_KEY;

// amqp.connect(RABBITMQ_URL, (err, connection) => {
//    if (err) {
//       console.log('Error AMQP.CONNECT: ', err);
//       throw err;
//    }
//    connection.createChannel((err, channel) => {
//       if (err) {
//          console.log('Error connection.createChannel: ', err);
//          throw err;
//       }
//       channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true, });
//       channel.assertQueue(QUEUE_NAME, { durable: true }, (err, q) => {
//          if (err) {
//             console.log('Error channel.assertQueue: ', err);
//             throw err;
//          }
//          console.log(' [*] Waiting for messages in %s. To exit press CTRL+C', q.queue);
//          channel.bindQueue(q.queue, EXCHANGE_NAME, ROUTING_KEY);
//          channel.consume(q.queue, (msg) => {
//             const messageContent = msg.content.toString();
//             // Emit the message to all connected clients
//             clientsHTTP2.forEach(clientsHTTP2 => clientsHTTP2.res.write(`data: ${messageContent}\n\n`));
//             console.log("\n%s", messageContent);    // Log the message to the console
//             channel.ack(msg);    // Acknowledge the message
//          });
//       });
//    });
// });

let clientsHTTP2 = [];

// support for HTTP/2 Server Push and SSL/TLS
const server = http2.createServer(options, (req, res) => {
// const server = http2.createSecureServer(options, (req, res) => {
   // Set CORS headers
   res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5000');
   res.setHeader('Access-Control-Allow-Methods', 'GET');
   res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
   res.setHeader('Access-Control-Allow-Credentials', 'true');

   // routings
   if (req.url === '/') {
      // Set SSE headers
      res.writeHead(200, {
         'Content-Type': 'text/event-stream',
         'Cache-Control': 'no-cache'
      });
      res.flushHeaders();  // Flush the headers to establish the connection to the client
      clientsHTTP2.push({ req, res });   // Add the client to the clients array

      // Remove the client from the clients array when the connection is closed
      req.on('close', () => {
         clientsHTTP2 = clientsHTTP2.filter(clientsHTTP2 => clientsHTTP2.req !== req);
      });
      req.on('error', (err) => {
         console.error('Request error:', err);
         clientsHTTP2 = clientsHTTP2.filter(clientsHTTP2 => clientsHTTP2.req !== req);
      });
      res.on('error', (err) => {
         console.error('Response error:', err);
         clientsHTTP2 = clientsHTTP2.filter(clientsHTTP2 => clientsHTTP2.req !== req);
      });
   }
   else {
      res.writeHead(404);
      res.end();
   }
});

const PORT = process.env.SERVICE_PORT || 4000;
server.listen(PORT, () => console.log(`Listening on port ${PORT} (SSL HTTP/2)`));
