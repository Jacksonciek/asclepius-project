/**
 *
 * To run the Message Listerner: 
 *    dotnet run listen or
 *    dotnet run countdown
 *    dotnet run simulate [deviceId] [volInfused] [totalTime]
 *
 * To run the Message Publisher: 
 *    dotnet run
 *
 * Note:
 * - execute 'dotnet run' inside PubSub/src folder
 * - Run the Message Listerner first before running the Message Publisher
 */

using System;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;

using RabbitMQ.Client;
using RabbitMQ.Client.Events;

using MessageBroker;

namespace PubSub;

class Program
{
   static System.Exception? _exception = null!;
   static AppSettings? _configs = null;
   static IConnection? _connection = null;
   static string? _exchangeType;

   static async Task Main(string[] args)
   {
      if (args.Length > 0)
      {
         // Read the configuration
         _configs = GetConfiguration("appsettings.json");
         if (_configs == null)
         {
            Console.WriteLine($"Failed to read the configuration file: {_exception}");
            return;
         }

         _connection = CreateRabbitMQConnection()!;
         if (_connection == null)
         {
            Console.WriteLine($"Failed to create RabbitMQ connection: {_exception}");
            return;
         }

         _exchangeType = _configs.BBraunDeviceEvent?.ExchangeType;
         string? prefix = _configs.BBraunDeviceEvent?.Prefix;
         string exchangeName = prefix + "." + _configs.BBraunDeviceEvent?.ExchangeName;
         string queueName = prefix + "." + _configs.BBraunDeviceEvent?.QueueName;
         if (args[0].Equals("countdown", StringComparison.CurrentCultureIgnoreCase))
         {
            await PublishCountdownMessage(exchangeName, queueName);
            GracefulShutdown();
            return;
         }
         else if (args[0].Equals("simulate", StringComparison.CurrentCultureIgnoreCase))
         {
            string bedNo = (args.Length > 1 && !string.IsNullOrEmpty(args[1])) ? args[1] : "0001";
            string deviceId = (args.Length > 2 && !string.IsNullOrEmpty(args[2])) ? args[2] : "device1";
            int volInfused = (args.Length > 3 && !string.IsNullOrEmpty(args[3])) ? int.Parse(args[3]) : 70;
            int totalTime = (args.Length > 4 && !string.IsNullOrEmpty(args[4])) ? int.Parse(args[4]) : 60; // in seconds
            await PublishJsonMessage(exchangeName, queueName, bedNo, deviceId, volInfused, totalTime);
            GracefulShutdown();
            return;
         }
         else if (args[0].Equals("listen", StringComparison.CurrentCultureIgnoreCase))
         {
            Thread listenerThread = new Thread(() => ListenToQueue(exchangeName, queueName));
            listenerThread.IsBackground = true;
            listenerThread.Start();
            // Block the main thread to keep the application running
            Console.WriteLine("Listening to the queue...");
            Console.WriteLine("Press [enter] to exit.");
            Console.ReadLine();
         }
         else if (args[0].Equals("hl7", StringComparison.CurrentCultureIgnoreCase))
         {
            PublishMessage(exchangeName, queueName);
            GracefulShutdown();
            return;
         }
      }
      Console.WriteLine("Usage: dotnet run [command] [options]");
      Console.WriteLine("Commands:");
      Console.WriteLine("  listen      : Listen to the queue");
      Console.WriteLine("  hl7         : Publish hl7 messages");
      Console.WriteLine("  countdown   : Publish countdown messages");
      Console.WriteLine("  simulate    : Publish JSON messages");
      Console.WriteLine("Options:");
      Console.WriteLine("  [bedNo]     : for 'simulate', Bed number (default: 0001)");
      Console.WriteLine("  [deviceId]  : for 'simulate', Device ID (default: device1)");
      Console.WriteLine("  [volInfused]: for 'simulate', Volume infused (default: 50)");
      Console.WriteLine("  [totalTime] : for 'simulate', Total time (default: 30)");
      return;
   }

   static IConnection? CreateRabbitMQConnection()
   {
      _exception = null;
      IConnection? connection = null;
      RabbitMQConnection? rabbitMQInstance = null;
      try
      {
         if (_configs != null && _configs.RabbitMQ != null)
         {
            rabbitMQInstance = new RabbitMQConnection(_configs.RabbitMQ.HostName!, _configs.RabbitMQ.Port);
            if (rabbitMQInstance.Exception != null) throw rabbitMQInstance.Exception;
         }
         else
            throw new Exception("Configuration is not valid");

         connection = rabbitMQInstance.GetConnection();
         if (rabbitMQInstance.Exception != null) throw rabbitMQInstance.Exception;
      }
      catch (Exception ex)
      {
         connection = null;
         _exception = ex;
      }
      return connection;
   }

   static AppSettings? GetConfiguration(string configFile)
   {
      _exception = null;
      AppSettings? appSettings = null;
      try
      {
         if (string.IsNullOrEmpty(configFile)) throw new Exception("Configuration file is not provided");

         IConfigurationRoot configs = new ConfigurationBuilder()
            .SetBasePath(Directory.GetCurrentDirectory())
            .AddJsonFile(configFile, optional: false, reloadOnChange: true)
            .Build();
         appSettings = new AppSettings(configs);
         if (appSettings.Exception != null) throw appSettings.Exception;

         if (string.IsNullOrEmpty(appSettings.RabbitMQ?.HostName))
            throw new Exception("RabbitMQ.HostName is not found or invalid in the configuration file");

         if (appSettings.RabbitMQ?.Port == 0)
            throw new Exception("RabbitMQ.Port is not found or invalid in the configuration file");

         if (string.IsNullOrEmpty(appSettings.BBraunDeviceEvent?.Prefix))
            throw new Exception("BBraunDeviceEvent.Prefix is not found in the configuration file");

         if (string.IsNullOrEmpty(appSettings.BBraunDeviceEvent?.ExchangeType))
            throw new Exception("BBraunDeviceEvent.ExchangeType is not found in the configuration file");
      }
      catch (Exception ex)
      {
         appSettings = null;
         _exception = ex;
      }
      return appSettings;
   }

   static void GracefulShutdown()
   {
      Console.WriteLine("Initiating graceful shutdown...");
      try
      {
         _connection?.Close();
         _connection?.Dispose();
         Console.WriteLine("RabbitMQ connection closed successfully.");
      }
      catch (Exception ex)
      {
         Console.WriteLine($"Error during graceful shutdown: {ex}");
      }
   }

   static void ListenToQueue(string exchangeName, string queueName)
   {
      _exception = null;
      try
      {
         if (_configs == null) throw new Exception("Configuration is not valid");
         if (_connection == null) throw new Exception("Connection is not valid");
         IModel channel = _connection.CreateModel();
         channel.ExchangeDeclare(exchange: exchangeName, type: _exchangeType, durable: true);
         channel.QueueDeclare(
            queue: queueName,
            durable: true, // Declare the queue as durable
            exclusive: false,
            autoDelete: false,
            arguments: null);
         channel.QueueBind(
            queue: queueName,
            exchange: exchangeName,
            routingKey: $"{queueName}.*");
         EventingBasicConsumer consumer = new EventingBasicConsumer(channel);
         consumer.Received += (model, ea) =>
         {
            byte[] body = ea.Body.ToArray();
            string message = Encoding.UTF8.GetString(body);
            Console.WriteLine($"Received message: {message}");
         };
         channel.BasicConsume(
            queue: queueName,
            autoAck: true,
            consumer: consumer);
      }
      catch (Exception ex)
      {
         Console.WriteLine($"Failed to listen to the queue: {ex}");
      }
   }

   static async void PublishMessage(string exchangeName, string queueName)
   {
      if (_configs == null) throw new Exception("Configuration is not valid");
      if (_connection == null) throw new Exception("Connection is not valid");
      (EventPublisher? eventPublisher, System.Exception? exception) = EventPublisher.Create(_connection, exchangeName, _exchangeType!, true);
      if (eventPublisher == null)
      {
         Console.WriteLine($"Failed to create EventPublisher instance: {exception}");
         return;
      }
      Console.WriteLine($"\nEventPublisher instance created successfully.\n");
      Console.WriteLine("Simulate publishing PCD-10 and PCD-01 messages...");

      // Create PCD10 and PCD01 messages
      string pcd10 = @"MSH|^~\&|PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|BBRAUN|DOC_AM_TEST|BB1|20230630182732+0000||ORU^R42^ORU_R01|63823746452518213020|P|2.6|||AL|NE||ASCII|en^English^ISO639||IHE_PCD_010^IHE PCD^1.3.6.1.4.1.19376.1.6.4.10^ISO
PID|||HO2009001||^^^^^^U||||||||||||||||||||||||||N
OBR|1|1111|5fb5aa81-16ca-11ee-846b-c0ee400d168f^PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|Drug2^Drug2|||20230630182730+0000
OBX|1||70053^MDC_DEV_PUMP_INFUS_SYRINGE_MDS^MDC|1.0.0.0|||||||X|||||N0001||P2449^^0012210000000000^EUI-64
OBX|2|ST|0^MDC_ATTR_PILLAR_ASSEMBLY^MDC|1.0.0.2|0^0^0^pillar-orientation-vertical^pillar-direction-right^slot-rack-direction-up||||||F|||||||_Bed1^^0012210000000000^EUI-64
OBX|3||70054^MDC_DEV_PUMP_INFUS_SYRINGE_VMD^MDC|1.1.0.0|||||||X
OBX|4|ST|184520^MDC_PUMP_DRUG_LIBRARY_NAME^MDC|1.1.0.1|druglib||||||R
OBX|5|CWE|68487^MDC_ATTR_EVT_COND^MDC|1.1.0.3|197288^MDC_EVT_PUMP_DELIV_START^MDC||||||R
OBX|6|ST|68488^MDC_ATTR_EVT_SOURCE^MDC|1.1.0.4|1.1.2.0||||||R
OBX|7|ST|67880^MDC_ATTR_ID_MODEL^MDC|1.1.0.8|B Braun SpacePlus Perfusor||||||F
OBX|8|ST|67972^MDC_ATTR_SYS_ID^MDC|1.1.0.9|ee794b2a-5e04-56b4-91e6-b4d637f1d894||||||F
OBX|9|ST|0^MDC_ATTR_PUMP_PILLAR_DETAILS^MDC|1.1.0.24|0^0||||||F|||||||CA1~Rm1~Bed1~Fac1~~~Bldg1~Fl1^^0012210000000000^EUI-64
OBX|10||70067^MDC_DEV_PUMP_DELIVERY_INFO^MDC|1.1.1.0|||||||X
OBX|11|CWE|184519^MDC_PUMP_INFUSING_STATUS^MDC|1.1.1.1|^pump-status-infusing||||||R
OBX|12|NM|158014^MDC_FLOW_FLUID_PUMP_CURRENT^MDC|1.1.1.2|20|265266^MDC_DIM_MILLI_L_PER_HR^MDC^mL/h^mL/h^UCUM|||||R
OBX|13|CWE|158016^MDC_PUMP_ACTIVE_SOURCES^MDC|1.1.1.3|^pump-source-info-primary||||||R
OBX|14||70071^MDC_DEV_PUMP_INFUSATE_SOURCE_PRIMARY_CHAN^MDC|1.1.2.0|||||||X
OBX|15|ST|158012^MDC_PUMP_SOURCE_CHANNEL_LABEL^MDC|1.1.2.1|Primary||||||R
OBX|16|ST|184514^MDC_DRUG_NAME_LABEL^MDC|1.1.2.2|Drug2||||||R
OBX|17|ST|184516^MDC_PUMP_DRUG_LIBRARY_CARE_AREA^MDC|1.1.2.4|CA2||||||R
OBX|18|NM|16935000^MDC_FLOW_FLUID_PUMP_SETTING^MDC|1.1.2.5|20|265266^MDC_DIM_MILLI_L_PER_HR^MDC^mL/h^mL/h^UCUM|||||R
OBX|19|NM|157924^MDC_RATE_DOSE^MDC|1.1.2.6|20|265522^MDC_DIM_MILLI_G_PER_HR^MDC^mg/h^mg/h^UCUM|||||R
OBX|20|NM|157760^MDC_CONC_DRUG^MDC|1.1.2.7|1|264306^MDC_DIM_MILLI_G_PER_ML^MDC^mg/mL^mg/mL^UCUM|||||R
OBX|21|NM|157884^MDC_VOL_FLUID_TBI^MDC|1.1.2.8|100|263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM|||||R
OBX|22|NM|157872^MDC_VOL_FLUID_TBI_REMAIN^MDC|1.1.2.9|99.42|263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM|||||R
OBX|23|NM|157993^MDC_VOL_FLUID_DELIV_TOTAL^MDC|1.1.2.11|0.58|263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM|||||R
OBX|24|NM|157999^MDC_DOSE_DRUG_TBI^MDC|1.1.2.12|100|263890^MDC_DIM_MILLI_G^MDC^mg^mg^UCUM|||||R
OBX|25|NM|158000^MDC_DOSE_DRUG_TBI_REMAIN^MDC|1.1.2.13|99.424|263890^MDC_DIM_MILLI_G^MDC^mg^mg^UCUM|||||R
OBX|26|NM|158001^MDC_DOSE_DRUG_DELIV_TOTAL^MDC|1.1.2.15|0.576|263890^MDC_DIM_MILLI_G^MDC^mg^mg^UCUM|||||R
OBX|27|NM|157996^MDC_TIME_PD_PROG^MDC|1.1.2.16|18000|264320^MDC_DIM_X_SEC^MDC^s^s^UCUM|||||R
OBX|28|NM|157916^MDC_TIME_PD_REMAIN^MDC|1.1.2.17|17896|264320^MDC_DIM_X_SEC^MDC^s^s^UCUM|||||R
OBX|29|CWE|158008^MDC_PUMP_PROGRAM_DELIVERY_MODE^MDC|1.1.2.21|^pump-program-delivery-mode-continuous||||||R
OBX|30|CWE|158005^MDC_PUMP_CURRENT_DELIVERY_STATUS^MDC|1.1.2.22|^pump-delivery-status-delivering||||||R
OBX|31||70091^MDC_DEV_PUMP_SYRINGE_INFO^MDC|1.1.6.0|||||||X
OBX|32|NM|157880^MDC_VOL_SYRINGE^MDC|1.1.6.1|50|263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM|||||R
OBX|33|NM|157984^MDC_VOL_SYRINGE_ACTUAL^MDC|1.1.6.2|28.9|263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM|||||R
OBX|34|ST|184488^MDC_SYRINGE_MANUFACTURER^MDC|1.1.6.3|B.Braun Omnifix 50/60 mL||||||R";

      HL7.BBraun.Message bbmPCD10 = new HL7.BBraun.Message(pcd10);
      if (!bbmPCD10.IsValid)
      {
         Console.WriteLine($"Failed to create PCD10 message: {bbmPCD10.Exception}");
         return;
      }
      string message = $"{bbmPCD10.MessageType} - {bbmPCD10.Version} - {bbmPCD10.MessageControlID} - {bbmPCD10.MessageDateTime}";
      Console.WriteLine($"Sending Message: {message}");
      await eventPublisher.PublishAsync($"{queueName}.PCD-10", message);

      if (eventPublisher.Exception != null)
      {
         Console.WriteLine($"Failed to publish PCD10 message: {eventPublisher.Exception}");
         return;
      }

      string pcd01 = @"MSH|^~\&|PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|BBRAUN|DOC_AM_TEST|BB1|20230630182224+0700||ORU^R01^ORU_R01|6382374614498176807|P|2.6|||AL|NE||ASCII|en^English^ISO639||IHE_PCD_001^IHE PCD^1.3.6.1.4.1.19376.1.6.4.1^ISO
PID|||HO2009001||^^^^^^U||||||||||||||||||||||||||N
OBR|1|5fb5aa81-16ca-11ee-846b-c0ee400d168f^PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|5fb5aa81-16ca-11ee-846b-c0ee400d168f^PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|Drug2^Drug2|||20230630182219+0000
OBX|1||70053^MDC_DEV_PUMP_INFUS_SYRINGE_MDS^MDC|1.0.0.0|||||||X|||||||P2449^^0012210000000000^EUI-64
OBX|2|ST|0^MDC_ATTR_PILLAR_ASSEMBLY^MDC|1.0.0.2|0^0^0^pillar-orientation-vertical^pillar-direction-right^slot-rack-direction-up||||||F
OBX|3||70054^MDC_DEV_PUMP_INFUS_SYRINGE_VMD^MDC|1.1.0.0|||||||X
OBX|4|ST|184520^MDC_PUMP_DRUG_LIBRARY_NAME^MDC|1.1.0.1|druglib||||||R
OBX|5|ST|67880^MDC_ATTR_ID_MODEL^MDC|1.1.0.8|B Braun SpacePlus Perfusor||||||F
OBX|6|ST|67972^MDC_ATTR_SYS_ID^MDC|1.1.0.9|ee794b2a-5e04-56b4-91e6-b4d637f1d894||||||F
OBX|7|ST|0^MDC_ATTR_PUMP_PILLAR_DETAILS^MDC|1.1.0.24|0^0||||||F
OBX|8||70067^MDC_DEV_PUMP_DELIVERY_INFO^MDC|1.1.1.0|||||||X
OBX|9|CWE|184519^MDC_PUMP_INFUSING_STATUS^MDC|1.1.1.1|^pump-status-infusing||||||R
OBX|10|NM|158014^MDC_FLOW_FLUID_PUMP_CURRENT^MDC|1.1.1.2|20|265266^MDC_DIM_MILLI_L_PER_HR^MDC^mL/h^mL/h^UCUM|||||R
OBX|11|CWE|158016^MDC_PUMP_ACTIVE_SOURCES^MDC|1.1.1.3|^pump-source-info-primary||||||R
OBX|12||70071^MDC_DEV_PUMP_INFUSATE_SOURCE_PRIMARY_CHAN^MDC|1.1.2.0|||||||X
OBX|13|ST|158012^MDC_PUMP_SOURCE_CHANNEL_LABEL^MDC|1.1.2.1|Primary||||||R
OBX|14|ST|184514^MDC_DRUG_NAME_LABEL^MDC|1.1.2.2|Drug2||||||R
OBX|15|ST|184516^MDC_PUMP_DRUG_LIBRARY_CARE_AREA^MDC|1.1.2.4|CA2||||||R
OBX|16|NM|16935000^MDC_FLOW_FLUID_PUMP_SETTING^MDC|1.1.2.5|20|265266^MDC_DIM_MILLI_L_PER_HR^MDC^mL/h^mL/h^UCUM|||||R
OBX|17|NM|157924^MDC_RATE_DOSE^MDC|1.1.2.6|20|265522^MDC_DIM_MILLI_G_PER_HR^MDC^mg/h^mg/h^UCUM|||||R
OBX|18|NM|157760^MDC_CONC_DRUG^MDC|1.1.2.7|1|264306^MDC_DIM_MILLI_G_PER_ML^MDC^mg/mL^mg/mL^UCUM|||||R
OBX|19|NM|157884^MDC_VOL_FLUID_TBI^MDC|1.1.2.8|100|263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM|||||R
OBX|20|NM|157872^MDC_VOL_FLUID_TBI_REMAIN^MDC|1.1.2.9|99.83|263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM|||||R
OBX|21|NM|157993^MDC_VOL_FLUID_DELIV_TOTAL^MDC|1.1.2.11|0.17|263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM|||||R
OBX|22|NM|157999^MDC_DOSE_DRUG_TBI^MDC|1.1.2.12|100|263890^MDC_DIM_MILLI_G^MDC^mg^mg^UCUM|||||R
OBX|23|NM|158000^MDC_DOSE_DRUG_TBI_REMAIN^MDC|1.1.2.13|99.83|263890^MDC_DIM_MILLI_G^MDC^mg^mg^UCUM|||||R
OBX|24|NM|158001^MDC_DOSE_DRUG_DELIV_TOTAL^MDC|1.1.2.15|0.17|263890^MDC_DIM_MILLI_G^MDC^mg^mg^UCUM|||||R
OBX|25|NM|157996^MDC_TIME_PD_PROG^MDC|1.1.2.16|18000|264320^MDC_DIM_X_SEC^MDC^s^s^UCUM|||||R
OBX|26|NM|157916^MDC_TIME_PD_REMAIN^MDC|1.1.2.17|17969|264320^MDC_DIM_X_SEC^MDC^s^s^UCUM|||||R
OBX|27|CWE|158008^MDC_PUMP_PROGRAM_DELIVERY_MODE^MDC|1.1.2.21|^pump-program-delivery-mode-continuous||||||R
OBX|28|CWE|158005^MDC_PUMP_CURRENT_DELIVERY_STATUS^MDC|1.1.2.22|^pump-delivery-status-delivering||||||R
OBX|29||70091^MDC_DEV_PUMP_SYRINGE_INFO^MDC|1.1.6.0|||||||X
OBX|30|NM|157880^MDC_VOL_SYRINGE^MDC|1.1.6.1|50|263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM|||||R
OBX|31|NM|157984^MDC_VOL_SYRINGE_ACTUAL^MDC|1.1.6.2|29.3|263762^MDC_DIM_MILLI_L^MDC^mL^mL^UCUM|||||R
OBX|32|ST|184488^MDC_SYRINGE_MANUFACTURER^MDC|1.1.6.3|B.Braun Omnifix 50/60 mL||||||R";

      HL7.BBraun.Message bbmPCD01 = new HL7.BBraun.Message(pcd01);
      if (!bbmPCD01.IsValid)
      {
         Console.WriteLine($"Failed to create PCD01 message: {bbmPCD01.Exception}");
         return;
      }
      message = $"{bbmPCD01.MessageType} - {bbmPCD01.Version} - {bbmPCD01.MessageControlID} - {bbmPCD01.MessageDateTime}";
      Console.WriteLine($"Sending Message: {message}");
      await eventPublisher.PublishAsync($"{queueName}.PCD-01", message);

      Console.WriteLine($"\nMessages published successfully.\n");
   }

   static async Task PublishCountdownMessage(string exchangeName, string queueName)
   {
      if (_configs == null) throw new Exception("Configuration is not valid");
      if (_connection == null) throw new Exception("Connection is not valid");
      (EventPublisher? eventPublisher, System.Exception? exception) = EventPublisher.Create(_connection, exchangeName, _exchangeType!, true);
      if (eventPublisher == null)
      {
         Console.WriteLine($"Failed to create EventPublisher instance: {exception}");
         return;
      }

      for (int i = 10; i >= 0; i--)
      {
         string messageContent = i.ToString("D6"); // Pad the number to 8 digits
         await eventPublisher.PublishAsync($"{queueName}.Countdown", messageContent);
         if (eventPublisher.Exception != null)
         {
            Console.WriteLine($"Failed to publish countdown message: {eventPublisher.Exception}");
            break;
         }
         await Task.Delay(2000);  // Delay for 2 seconds
      }

      Console.WriteLine("Messages published successfully");
   }

   static async Task PublishJsonMessage_1(string exchangeName, string queueName, string bedNo = "0001", string deviceId = "device1", double volInfused = 50, int iterations = 10)
   {
      if (_configs == null) throw new Exception("Configuration is not valid");
      if (_connection == null) throw new Exception("Connection is not valid");
      (EventPublisher? eventPublisher, System.Exception? exception) = EventPublisher.Create(_connection, exchangeName, _exchangeType!, true);
      if (eventPublisher == null)
      {
         Console.WriteLine($"Failed to create EventPublisher instance: {exception}");
         return;
      }

      double decrement = volInfused / iterations;
      int delay = 1000;  // Delay for 1 second

      var jsonMessage = new Dictionary<string, object>
      {
         { "eventType" , "ORU^R40^ORU_R40" },
         { "medicalNo", "123456789" },
         { "time", DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ") },
         { "deviceID", deviceId },
         { "physicianName", ""},
         { "bedNo", bedNo },
         { "status", true },
         { "totalInfused", volInfused },
         { "volInfused", volInfused },
         { "volUnit", "mL" },
         { "drugName", "Natrium sulfate" },
         { "alertText", "running" },
         { "details", new Dictionary<string, string>
            {
               { "name", "Patient 2" },
               { "foto", "https://png.pngtree.com/png-vector/20190710/ourmid/pngtree-user-vector-avatar-png-image_1541962.jpg" },
               { "status", "" },
               { "address", "Jl. Raya No. 123" },
               { "Bp", "90/200" },
               { "Map", "20" },
               { "Hr", "72" },
               { "Rr", "20" },
               { "Sp02", "98" },
               { "risikoJatuh", "true" },
               { "alergies", "penicillin" },
               { "gender", "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTSB2d8whfSuCbKDCzSok1vvBVkrxOwJ2pPQ&s" },
               { "age", "20" },
               { "date", "26-11-2024" },
               { "amount", "" }
            }
         }
      };

      while (iterations > 0)
      {
         jsonMessage["time"] = DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ");
         jsonMessage["volInfused"] = Math.Round(Math.Max((double)jsonMessage["volInfused"] - decrement, 0), 4);

         if ((double)jsonMessage["volInfused"] < 20 && (double)jsonMessage["volInfused"] > 0)
         {
            jsonMessage["alertText"] = "warning";
         }

         string jsonString = JsonSerializer.Serialize(jsonMessage);
         await eventPublisher.PublishAsync($"{queueName}.{deviceId}", jsonString);
         if (eventPublisher.Exception != null)
         {
            Console.WriteLine($"Failed to publish countdown message: {eventPublisher.Exception}");
            break;
         }
         await Task.Delay(delay);  // delay
         iterations--;  // decrease the countdown time
      }
      jsonMessage["time"] = DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ");
      jsonMessage["volInfused"] = 0;
      jsonMessage["status"] = true;
      jsonMessage["alertText"] = "idle";
      string finalJsonString = JsonSerializer.Serialize(jsonMessage);
      await eventPublisher.PublishAsync($"{queueName}.{deviceId}", finalJsonString);
      Console.WriteLine("JSON messages published successfully");
   }  // PublishJsonMessage_1

   static async Task PublishJsonMessage(string exchangeName, string queueName, string bedNo = "0001", string deviceId = "device1", double volInfused = 50, int iterations = 10)
   {
      if (_configs == null) throw new Exception("Configuration is not valid");
      if (_connection == null) throw new Exception("Connection is not valid");
      (EventPublisher? eventPublisher, System.Exception? exception) = EventPublisher.Create(_connection, exchangeName, _exchangeType!, true);
      if (eventPublisher == null)
      {
         Console.WriteLine($"Failed to create EventPublisher instance: {exception}");
         return;
      }

      double decrement = volInfused / iterations;
      int delay = 1000;  // Delay for 1 second

      var oru42Start = new Dictionary<string, object>
      {
         { "msgType", "dvc" },
         { "time", DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ") },
         { "deviceID", deviceId },
         { "eventType", "ORU^R42^ORU_R01" },
         { "status", true },
         { "isBolus", false },
         { "serviceUnit", new Dictionary<string, object>
            {
               { "code", "ICU" },
               { "name", "Incentive Care Unit" }
            }
         },
         { "room", new Dictionary<string, object>
            {
               { "code", "VIP-I" },
               { "name", "VIP I room" }
            }
         },
         { "bedCode", bedNo },
         { "physicianName", "Prof. Dr. John Doe Wrapper Dowson"},
         { "patient", new Dictionary<string, object>
            {
               { "medicalNo", "000-000-001" },
               { "name", "Jane Doe" },
               { "gender", "0003^F" },
               { "age", "25" },
               { "photo", "" },
            }
         },
         { "infuse", new Dictionary<string, object>
            {
               { "drugName", "Dopamine" },
               { "drugTextColor", "#000" },
               { "drugBgColor", "#ffc6ef" },
               { "volInfused", volInfused },
               { "volInfusedUnit", "mL" },
               { "actualInfused", volInfused },
               { "actualInfusedUnit", "mL" },
               { "doseRate", "5.0" },
               { "vdoseRateUnit", "mcg/kg/min" },
            }
         },
         { "vitalSigns", new Dictionary<string, object>
            {
               { "Bp", "0/0"},
               { "Map", "0"},
               { "Hr", "0"},
               { "Rr", "0"},
               { "SpO2", "0"},
            }
         },
         { "clinicalRisks", new Dictionary<string, object>
            {
               { "Alergies", false},
               { "risikoJatuh", false},
               { "dnr", false},
               { "ews", false},
            }
         },
         { "alertText", "" }
      };

      var oru42End = new Dictionary<string, object>
      {
         { "msgType", "dvc" },
         { "time", DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ") },
         { "deviceID", deviceId },
         { "eventType", "ORU^R42^ORU_R01" },
         { "status", false },
         { "isBolus", false },
         { "serviceUnit", new Dictionary<string, object>
            {
               { "code", "ICU" },
               { "name", "Incentive Care Unit" }
            }
         },
         { "room", new Dictionary<string, object>
            {
               { "code", "VIP-I" },
               { "name", "VIP I room" }
            }
         },
         { "bedCode", bedNo },
         { "physicianName", "Prof. Dr. John Doe Wrapper Dowson"},
         { "patient", new Dictionary<string, object>
            {
               { "medicalNo", "000-000-001" },
               { "name", "Jane Doe" },
               { "gender", "0003^F" },
               { "age", "25" },
               { "photo", "" },
            }
         },
         { "infuse", new Dictionary<string, object>
            {
               { "drugName", "Dopamine" },
               { "drugTextColor", "#000" },
               { "drugBgColor", "#ffc6ef" },
               { "volInfused", volInfused },
               { "volInfusedUnit", "mL" },
               { "actualInfused", 0 },
               { "actualInfusedUnit", "mL" },
               { "doseRate", "5.0" },
               { "vdoseRateUnit", "mcg/kg/min" },
            }
         },
         { "vitalSigns", new Dictionary<string, object>
            {
               { "Bp", "0/0"},
               { "Map", "0"},
               { "Hr", "0"},
               { "Rr", "0"},
               { "SpO2", "0"},
            }
         },
         { "clinicalRisks", new Dictionary<string, object>
            {
               { "Alergies", false},
               { "risikoJatuh", false},
               { "dnr", false},
               { "ews", false},
            }
         },
         { "alertText", "" }
      };

      var oru40 = new Dictionary<string, object>
      {
         { "msgType", "dvc" },
         { "time", DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ") },
         { "deviceID", deviceId },
         { "eventType", "ORU^R40^ORU_R40" },
         { "status", true },
         { "isBolus", false },
         { "serviceUnit", new Dictionary<string, object>
            {
               { "code", "ICU" },
               { "name", "Incentive Care Unit" }
            }
         },
         { "room", new Dictionary<string, object>
            {
               { "code", "VIP-I" },
               { "name", "VIP I room" }
            }
         },
         { "bedCode", bedNo },
         { "physicianName", "Prof. Dr. John Doe Wrapper Dowson"},
         { "patient", new Dictionary<string, object>
            {
               { "medicalNo", "000-000-001" },
               { "name", "Jane Doe" },
               { "gender", "0003^F" },
               { "age", "25" },
               { "photo", "" },
            }
         },
         { "infuse", new Dictionary<string, object>
            {
               { "drugName", "Dopamine" },
               { "drugTextColor", "#000" },
               { "drugBgColor", "#ffc6ef" },
               { "volInfused", volInfused },
               { "volInfusedUnit", "mL" },
               { "actualInfused", 0 },
               { "actualInfusedUnit", "mL" },
               { "doseRate", "5.0" },
               { "vdoseRateUnit", "mcg/kg/min" },
            }
         },
         { "vitalSigns", new Dictionary<string, object>
            {
               { "Bp", "0/0"},
               { "Map", "0"},
               { "Hr", "0"},
               { "Rr", "0"},
               { "SpO2", "0"},
            }
         },
         { "clinicalRisks", new Dictionary<string, object>
            {
               { "Alergies", false},
               { "risikoJatuh", false},
               { "dnr", false},
               { "ews", false},
            }
         },
         { "alertText", "Syringe Near Empty" }
      };

      var oru01 = new Dictionary<string, object>
      {
         { "msgType", "dvc" },
         { "time", DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ") },
         { "deviceID", deviceId },
         { "eventType", "ORU^R01^ORU_R01" },
         { "status", true },
         { "isBolus", false },
         { "serviceUnit", new Dictionary<string, object>
            {
               { "code", "ICU" },
               { "name", "Incentive Care Unit" }
            }
         },
         { "room", new Dictionary<string, object>
            {
               { "code", "VIP-I" },
               { "name", "VIP I room" }
            }
         },
         { "bedCode", bedNo },
         { "physicianName", "Prof. Dr. John Doe Wrapper Dowson"},
         { "patient", new Dictionary<string, object>
            {
               { "medicalNo", "000-000-001" },
               { "name", "Jane Doe" },
               { "gender", "0003^F" },
               { "age", "25" },
               { "photo", "" },
            }
         },
         { "infuse", new Dictionary<string, object>
            {
               { "drugName", "Dopamine" },
               { "drugTextColor", "#000" },
               { "drugBgColor", "#ffc6ef" },
               { "volInfused", volInfused },
               { "volInfusedUnit", "mL" },
               { "actualInfused", volInfused },
               { "actualInfusedUnit", "mL" },
               { "doseRate", "5.0" },
               { "vdoseRateUnit", "mcg/kg/min" },
            }
         },
         { "vitalSigns", new Dictionary<string, object>
            {
               { "Bp", "0/0"},
               { "Map", "0"},
               { "Hr", "0"},
               { "Rr", "0"},
               { "SpO2", "0"},
            }
         },
         { "clinicalRisks", new Dictionary<string, object>
            {
               { "Alergies", false},
               { "risikoJatuh", false},
               { "dnr", false},
               { "ews", false},
            }
         },
         { "alertText", "" }
      };

      // send ORU 42 start message
      oru42Start["time"] = DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ");
      if (!await PublishMessageAsync(oru42Start, eventPublisher, queueName, deviceId, delay)) return;

      // send and iterate ORU 01 messages
      while (iterations > 0)
      {
         var infuse = (Dictionary<string, object>)oru01["infuse"];
         infuse["actualInfused"] = Math.Round(Math.Max((double)infuse["actualInfused"] - decrement, 0), 4);

         if (((double)infuse["actualInfused"] / (double)infuse["volInfused"]) * 100 < 15)
         {
            // send ORU 42 start message
            oru40["time"] = DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ");
            if (!await PublishMessageAsync(oru40, eventPublisher, queueName, deviceId, delay)) return;
         }

         oru01["time"] = DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ");
         if (!await PublishMessageAsync(oru01, eventPublisher, queueName, deviceId, delay)) break;

         iterations--;  // decrease the countdown time
      }

      // send ORU 42 end message
      oru42End["time"] = DateTime.Now.ToString("yyyy-MM-ddTHH:mm:ss.fffZ");
      if (!await PublishMessageAsync(oru42End, eventPublisher, queueName, deviceId, delay)) return;

      Console.WriteLine("JSON messages published successfully");
   }  // PublishJsonMessage

   static async Task<bool> PublishMessageAsync(object jsonMessage, EventPublisher eventPublisher, string queueName, string deviceId, int delay)
   {
      try
      {
         string jsonString = JsonSerializer.Serialize(jsonMessage);
         await eventPublisher.PublishAsync($"{queueName}.{deviceId}", jsonString);
         if (eventPublisher.Exception != null)
         {
            Console.WriteLine($"Failed to publish countdown message: {eventPublisher.Exception}");
            return false;
         }
         await Task.Delay(delay);  // delay
         return true;
      }
      catch (Exception ex)
      {
         Console.WriteLine($"An error occurred: {ex.Message}");
         return false;
      }
   }

}