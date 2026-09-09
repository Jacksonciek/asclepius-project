const express = require('express');
const http2 = require('http2');
const fs = require('fs');
const cors = require('cors');
const app = express();
const options = {
  key: fs.readFileSync(process.cwd() + '/cert/private-key.pem'),
  cert: fs.readFileSync(process.cwd() + '/cert/certificate.pem')
};
let clientsHTTP2 = [];
const server = http2.createServer(options, (req, res) => {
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
  }
  else {
    res.writeHead(404);
    res.end('Not Found');
  }
});
const samplePatients = [
  {
    "patient_name": "Alice Johnson",
    "gender": "female",
    "age": 45,
    "patient_photo":"", 
    "doctor_name": "Dr. Brown",
    "room": "103",
    "bed": "C2",
    "vital_signs": {
      "bp": "130/85",
      "map": "100",
      "hr": "72",
      "rr": "20",
      "spo2": "96"
    },
    "ews": true,
    "dnr": false,
    "alergy": false,
    "fallrisk": true,
    "progress_bar": [
      {
        "medicine": "Dobutamine",
        "pump_device_serial_number": "0201",
        "dose_rate": "2.5",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "30.00",
          "infused_amount": "60.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      },
      {
        "medicine": "Dobutamine",
        "pump_device_serial_number": "0201",
        "dose_rate": "2.5",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "30.00",
          "infused_amount": "60.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      },
      {
        "medicine": "Dobutamine",
        "pump_device_serial_number": "0222",
        "dose_rate": "2.5",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "30.00",
          "infused_amount": "60.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      }
    ]
  },
  {
    "patient_name": "William Rodriguez",
    "gender": "male",
    "age": 55,
    "patient_photo":"", 
    "doctor_name": "Dr. Clark",
    "room": "110",
    "bed": "J3",
    "vital_signs": {
      "bp": "140/90",
      "map": "107",
      "hr": "85",
      "rr": "22",
      "spo2": "95"
    },
    "ews": false,
    "dnr": true,
    "alergy": true,
    "fallrisk": false,
    "progress_bar": [
      {
        "medicine": "Vasopressin",
        "pump_device_serial_number": "0222",
        "dose_rate": "2.0",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "10.00",
          "infused_amount": "20.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "33"
        }
      },
      {
        "medicine": "Vasopressin",
        "pump_device_serial_number": "0222",
        "dose_rate": "1.0",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "10.00",
          "infused_amount": "20.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "33"
        }
      }
    ]
  },
  {
    "patient_name": "Robert Chen",
    "gender": "male",
    "age": 52,
    "patient_photo":"", 
    "doctor_name": "Dr. Wilson",
    "room": "104",
    "bed": "D3",
    "vital_signs": {
      "bp": "125/82",
      "map": "96",
      "hr": "68",
      "rr": "17",
      "spo2": "99"
    },
    "ews": false,
    "dnr": true,
    "alergy": true,
    "fallrisk": false,
    "progress_bar": [
      {
        "medicine": "Norepinephrine",
        "pump_device_serial_number": "0222",
        "dose_rate": "0.4",
        "dose_rate_unit": "units/min",
        "infused_progress_bar": {
          "remaining_volume": "45.00",
          "infused_amount": "15.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "25"
        }
      }
    ]
  },
  {
    "patient_name": "Michael Smith",
    "gender": "male",
    "age": 34,
    "patient_photo":"", 
    "doctor_name": "Dr. White",
    "room": "104",
    "bed": "D4",
    "vital_signs": {
      "bp": "140/90",
      "map": "107",
      "hr": "85",
      "rr": "22",
      "spo2": "95"
    },
    "ews": false,
    "dnr": true,
    "alergy": true,
    "fallrisk": false,
    "progress_bar": [
      {
        "medicine": "Vasopressin",
        "pump_device_serial_number": "0201",
        "dose_rate": "2.0",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "10.00",
          "infused_amount": "20.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "33"
        }
      },
      {
        "medicine": "Vasopressin",
        "pump_device_serial_number": "2012",
        "dose_rate": "1.2",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "10.00",
          "infused_amount": "20.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "33"
        }
      }
    ]
  },
  {
    "patient_name": "Emily Davis",
    "gender": "female",
    "age": 50,
    "patient_photo":"", 
    "doctor_name": "Dr. Green",
    "room": "105",
    "bed": "E1",
    "vital_signs": {
      "bp": "115/75",
      "map": "88",
      "hr": "78",
      "rr": "17",
      "spo2": "99"
    },
    "ews": true,
    "dnr": true,
    "alergy": false,
    "fallrisk": true,
    "progress_bar": [
      {
        "medicine": "Milrinone",
        "pump_device_serial_number": "0031",
        "dose_rate": "0.5",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "40.00",
          "infused_amount": "80.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      },
      {
        "medicine": "Milrinone",
        "pump_device_serial_number": "0201",
        "dose_rate": "0.5",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "40.00",
          "infused_amount": "80.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      },
      {
        "medicine": "Milrinone",
        "pump_device_serial_number": "0201",
        "dose_rate": "0.5",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "40.00",
          "infused_amount": "80.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      }
    ]
  },
  {
    "patient_name": "David Wilson",
    "gender": "male",
    "age": 60,
    "patient_photo":"", 
    "doctor_name": "Dr. Black",
    "room": "106",
    "bed": "F3",
    "vital_signs": {
      "bp": "125/80",
      "map": "95",
      "hr": "70",
      "rr": "19",
      "spo2": "97"
    },
    "ews": false,
    "dnr": false,
    "alergy": true,
    "fallrisk": false,
    "progress_bar": [
      {
        "medicine": "Nitroglycerin",
        "pump_device_serial_number": "0201",
        "dose_rate": "3.0",
        "dose_rate_unit": "units/min",
        "infused_progress_bar": {
          "remaining_volume": "50.00 ",
          "infused_amount": "100.00 ",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      }
    ]
  },
  {
    "patient_name": "Sophia Martinez",
    "gender": "female",
    "age": 28,
    "patient_photo":"", 
    "doctor_name": "Dr. Lee",
    "room": "107",
    "bed": "G2",
    "vital_signs": {
      "bp": "118/76",
      "map": "90",
      "hr": "74",
      "rr": "18",
      "spo2": "98"
    },
    "ews": true,
    "dnr": true,
    "alergy": false,
    "fallrisk": true,
    "progress_bar": [
      {
        "medicine": "Insulin",
        "pump_device_serial_number": "0201",
        "dose_rate": "2.0",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "15.00",
          "infused_amount": "30.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      },
      {
        "medicine": "Insulin",
        "pump_device_serial_number": "0201",
        "dose_rate": "1.0",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "15.00",
          "infused_amount": "30.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      }
    ]
  },
  {
    "patient_name": "James Brown",
    "gender": "male",
    "age": 35,
    "patient_photo":"", 
    "doctor_name": "Dr. Taylor",
    "room": "108",
    "bed": "H4",
    "vital_signs": {
      "bp": "130/85",
      "map": "100",
      "hr": "72",
      "rr": "20",
      "spo2": "96"
    },
    "ews": true,
    "dnr": false,
    "alergy": false,
    "fallrisk": true,
    "progress_bar": [
      {
        "medicine": "Dobutamine",
        "pump_device_serial_number": "0201",
        "dose_rate": "2.5",
        "dose_rate_unit": "units/min",
        "infused_progress_bar": {
          "remaining_volume": "30.00",
          "infused_amount": "60.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      }
    ]
  },
  {
    "patient_name": "Olivia Garcia",
    "gender": "female",
    "age": 40,
    "patient_photo":"", 
    "doctor_name": "Dr. Harris",
    "room": "109",
    "bed": "I1",
    "vital_signs": {
      "bp": "120/80",
      "map": "93",
      "hr": "75",
      "rr": "18",
      "spo2": "98"
    },
    "ews": true,
    "dnr": true,
    "alergy": false,
    "fallrisk": true,
    "progress_bar": [
      {
        "medicine": "Dopamine",
        "pump_device_serial_number": "0201",
        "dose_rate": "5.0",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "25.00",
          "infused_amount": "50.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "50"
        }
      },
      {
        "medicine": "Epinephrine",
        "pump_device_serial_number": "0201",
        "dose_rate": "0.1",
        "dose_rate_unit": "mcg/kg/min",
        "infused_progress_bar": {
          "remaining_volume": "15.00",
          "infused_amount": "30.00",
          "infused_amount_unit": "mL",
          "progress_percentage": "66"
        }
      }
    ]
  }
];

let currentPatientIndex = 0;

setInterval(() => {
  if (clientsHTTP2.length > 0) {
    const currentPatient = samplePatients[currentPatientIndex];
    const updatedPatient = JSON.parse(JSON.stringify(currentPatient));

    updatedPatient.vital_signs.hr = (70 + Math.floor(Math.random() * 20)).toString();
    updatedPatient.vital_signs.bp = `${110 + Math.floor(Math.random() * 20)}/${70 + Math.floor(Math.random() * 15)}`;
    updatedPatient.vital_signs.spo2 = `${95 + Math.floor(Math.random() * 5)}`;

    if (updatedPatient.progress_bar && updatedPatient.progress_bar.length > 0) {
      updatedPatient.progress_bar.forEach(progress => {
        const currentPercentage = parseInt(progress.infused_progress_bar.progress_percentage);
        const newPercentage = Math.min(currentPercentage + 1 + Math.floor(Math.random() * 5), 100);
        progress.infused_progress_bar.progress_percentage = `${newPercentage}`;
        const totalVolume = 100;
        const infusedAmount = (totalVolume * newPercentage / 100).toFixed(2);
        const remainingVolume = (totalVolume - infusedAmount).toFixed(2);
        progress.infused_progress_bar.infused_amount = `${infusedAmount}`;
        progress.infused_progress_bar.remaining_volume = `${remainingVolume}`;
      });
    }

    console.log(`Sending updated patient data: ${updatedPatient.patient_name}`);
    clientsHTTP2.forEach(client => {
      try {
        client.stream.write(`event: patientUpdate\n`);
        client.stream.write(`data: ${JSON.stringify(updatedPatient)}\n\n`);
      } catch (err) {
        console.error(`Error sending to client: ${err.message}`);
      }
    });

    currentPatientIndex = (currentPatientIndex + 1) % samplePatients.length;
  }
}, 3000);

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

const PORT = process.env.SERVICE_PORT || 4000;
const HTTP_PORT = process.env.HTTP_PORT || 4001;
server.listen(PORT, () => console.log(`HTTP/2 server listening on port ${PORT} (SSL)`));
app.listen(HTTP_PORT, () => console.log(`HTTP/1.1 server listening on port ${HTTP_PORT}`));