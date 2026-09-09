using Microsoft.Extensions.Configuration;

namespace PubSub;

public class RabbitMQSettings
{
   public string? HostName { get; set; }
   public int Port { get; set; }
}

public class BBraunDeviceEventSettings
{
   public string? ExchangeType { get; set; }
   public string? Prefix { get; set; }
   public string? ExchangeName { get; set; }
   public string? QueueName { get; set; }
}

public class AppSettings
{
   public RabbitMQSettings? RabbitMQ { get; set; }
   public BBraunDeviceEventSettings? BBraunDeviceEvent { get; set; }
   public System.Exception? Exception { get; set; }

   public AppSettings(IConfigurationRoot configuration)
   {
      this.Exception = null;
      try
      {
         configuration.GetSection("RabbitMQ").Bind(RabbitMQ = new RabbitMQSettings());
         configuration.GetSection("BBraunDeviceEvent").Bind(BBraunDeviceEvent = new BBraunDeviceEventSettings());
      }
      catch (System.Exception ex)
      {
         this.Exception = ex;
      }
   }
}