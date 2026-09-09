using System;
using System.Text;

using RabbitMQ.Client;

namespace MessageBroker;
public class EventPublisher : IDisposable
{
   private readonly IModel _channel = null!;
   private readonly string _exchangeName = string.Empty;
   private readonly SemaphoreSlim _semaphore = null!;
   private bool _disposed = false;

   public System.Exception? Exception { get; private set; } = null; // Exception object to store any exception that occurs during initialization
   public bool IsInitialized { get; private set; } = false; // Flag to indicate if the instance is initialized, default is false
   public bool LastPublishSucceeded { get; private set; } = false; // Flag to indicate if the last publish was failed or succeeded, default is false

   public EventPublisher()
   {
   }

   public static (EventPublisher? instance, Exception? exception) Create(IConnection connection, string exchangeName, string exchangeType, bool durable)
   {
      EventPublisher instance = new EventPublisher(connection, exchangeName, exchangeType, durable);
      if (!instance.IsInitialized)
      {
         instance.Dispose();
         return (null, instance.Exception);
      }
      return (instance, null);
   }

   private EventPublisher(IConnection connection, string exchangeName, string exchangeType, bool durable)
   {
      try
      {
         _channel = connection == null ? throw new ArgumentNullException(nameof(connection)) : connection.CreateModel();
         _exchangeName = string.IsNullOrEmpty(exchangeName) ? throw new ArgumentException("Exchange name cannot be null or empty", nameof(exchangeName)) : exchangeName;

         if (string.IsNullOrEmpty(exchangeType))
            throw new ArgumentException("Exchange type cannot be null or empty", nameof(exchangeType));
         _channel.ExchangeDeclare(exchange: exchangeName, type: exchangeType, durable: durable);

         _semaphore = new SemaphoreSlim(1, 1);
         IsInitialized = true; // Set the flag to indicate successful initialization
      }
      catch (Exception ex)
      {
         Exception = ex; // Store the exception object
         IsInitialized = false; // Set the flag to indicate initialization failure
      }
   }

   // Method to publish a message asynchronously
   public async Task PublishAsync(string routingKey, string message, CancellationToken cancellationToken = default)
   {
      Exception = null;
      LastPublishSucceeded = false;

      if (!IsInitialized)
      {
         Exception = new InvalidOperationException("The instance is not initialized");
         return;
      }

      var body = Encoding.UTF8.GetBytes(message);
      await _semaphore.WaitAsync(cancellationToken);
      try
      {
         IBasicProperties properties = _channel.CreateBasicProperties();
         properties.Persistent = true; // Set message persistence

         _channel.BasicPublish(
            exchange: _exchangeName,
            routingKey: routingKey,
            basicProperties: properties,
            body: body);
         LastPublishSucceeded = true; // Set the flag to true on successful publish
      }
      catch (Exception ex)
      {
         Exception = ex; // Store the exception object
      }
      finally
      {
         _semaphore.Release();
      }
   }

   private void Dispose(bool disposing)
   {
      if (!_disposed)
      {
         if (disposing)
         {
            _channel?.Dispose();
            _semaphore?.Dispose();
         }
         _disposed = true;
      }
   }

   // clean up resources
   public void Dispose()
   {
      Dispose(true);
      GC.SuppressFinalize(this);
   }
}
