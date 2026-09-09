// publisher.js
const amqp = require('amqplib');

const EXCHANGE_NAME = 'terumo.dashboard';
const DEVICE_NAME = 'terumo';

// Sample patient data to send
const patientData = {
  "deviceName": "terumo",
  "dashboardName": "B",
  "bedNo": "1",
  "deviceId": "xxxx",
  "time": "yyyy-MM-ddTHH:mm:ss.fffZ",
  "medicalNo": "00-04-97-91",
  "patient_name": "BUBUN HasdasdasOERUDIN",
  "gender": "male",
  "age": 54,
  "doctor_name": "DR. AGUS JANWAR, SP.AN",
  "service_unit_code": "ANN",
  "service_unit_name": "ANNA",
  "room_code": "ANN101",
  "room_name": "ANNA 101",
  "bed": "AN101-1",
  "vital_signs": {
    "bp": "80/46",
    "map": "57.33",
    "hr": "48",
    "rr": "59",
    "spo2": "50"
  },
  "ews": false,
  "dnr": false,
  "alergy": false,
  "fallrisk": false,
  "progress_bar": [
    {
      "pump_device_serial_number": "2302010021",
      "medicine": "Dopamine (200 mg/50 ml)",
      "dose_rate": 7.5,
      "dose_rate_unit": "mL",
      "infused_progress_bar": {
        "remaining_volume": 9.74,
        "infused_amount": 0.26,
        "amount_unit": "mL",
        "progress_percentage": 97.4
      }
    },
    {
      "pump_device_serial_number": "2302010021",
      "medicine": "Dopamine (200 mg/50 ml)",
      "dose_rate": 7.5,
      "dose_rate_unit": "mL",
      "infused_progress_bar": {
        "remaining_volume": 9.74,
        "infused_amount": 0.26,
        "amount_unit": "mL",
        "progress_percentage": 97.4
      }
    }
  ],
  "list_alert": [
    {
      "alert_text": "ALARM_UNPLACED_AC_CABLE"
    }
  ]
};

// Function to send messages to RabbitMQ
async function publishMessage() {
  try {
    const connection = await amqp.connect('amqp://localhost');
    const channel = await connection.createChannel();

    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });

    // Example: Send the message to dashboard.A.bed.1
    const routingKey = "dashboard.A.bed.1";

    channel.publish(EXCHANGE_NAME, routingKey, Buffer.from(JSON.stringify(patientData)));
    console.log(`[x] Sent data to routing key '${routingKey}'`);

    setTimeout(() => {
      connection.close();
      process.exit(0);
    }, 500);
  } catch (error) {
    console.error('Error publishing message:', error);
  }
}

publishMessage();
