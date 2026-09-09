// publisher.js

const amqp = require('amqplib');

// Default settings
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:15673';
const EXCHANGE_NAME = 'terumo.dashboard';

/**
 * Publish patient data to RabbitMQ
 * @param {Object} data - Patient data to publish
 * @param {String} dashboardName - Target dashboard (A, B, C)
 * @param {String} bedNo - Target bed number
 * @returns {Promise<Object>} - Result of the operation
 */
async function publishMessage(data, dashboardName = 'A', bedNo = '1') {
  try {
    console.log(`Connecting to RabbitMQ at ${RABBITMQ_URL}...`);
    const connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();
    
    // Ensure exchange exists
    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });
    
    // Set default values for required fields
    const messageData = {
      ...data,
      deviceName: data.deviceName || 'terumo',
      dashboardName: data.dashboardName || dashboardName,
      bedNo: data.bedNo || bedNo,
      time: data.time || new Date().toISOString()
    };
    
    // Construct routing key
    const routingKey = `dashboard.${dashboardName}.bed.${bedNo}`;
    
    // Publish the message
    channel.publish(
      EXCHANGE_NAME, 
      routingKey, 
      Buffer.from(JSON.stringify(messageData))
    );
    
    console.log(`[x] Sent data to routing key '${routingKey}'`);
    
    // Close connection after sending
    setTimeout(() => {
      connection.close();
      return { success: true, routingKey };
    }, 500);
    
    return { success: true, routingKey };
  } catch (error) {
    console.error('Error publishing message:', error);
    return { success: false, error: error.message };
  }
}

// Export the function for use in other files
module.exports = { publishMessage };

// If run directly, publish a sample message
if (require.main === module) {
  // Parse command line arguments
  const dashboardName = process.argv[2] || 'A';
  const bedNo = process.argv[3] || '1';
  
  const samplePatientData = {
    "deviceName": "terumo",
    "dashboardName": dashboardName,
    "bedNo": bedNo,
    "deviceId": "test-123",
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
  
  console.log(`Publishing test data to dashboard ${dashboardName}, bed ${bedNo}`);
  publishMessage(samplePatientData, dashboardName, bedNo);
}