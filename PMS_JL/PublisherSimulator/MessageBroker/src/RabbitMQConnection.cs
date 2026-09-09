using System;
using System.Reflection.Metadata.Ecma335;

using RabbitMQ.Client;

namespace MessageBroker;

public sealed class RabbitMQConnection : IDisposable
{
   private readonly Lazy<IConnection> _lazyConnection;
   private bool _disposed = false;
   private readonly object _disposeLock = new object();

   public System.Exception? Exception { get; private set; } = null;

   public RabbitMQConnection(string hostName, int port)
   {
      _lazyConnection = new Lazy<IConnection>(() =>
      {
         var factory = new ConnectionFactory() { HostName = hostName, Port = port };
         try
         {
            Exception = null;
            return factory.CreateConnection();
         }
         catch (Exception ex)
         {
            Exception = ex;
#pragma warning disable CS8603 // Possible null reference return.
            return null;
#pragma warning restore CS8603 // Possible null reference return.
         }
      }, LazyThreadSafetyMode.ExecutionAndPublication);
   }

   public IConnection GetConnection()
   {
      if (_disposed) throw new ObjectDisposedException(nameof(RabbitMQConnection));
      return _lazyConnection.Value;
   }

   private void Dispose(bool disposing)
   {
      Exception = null;
      if (_disposed) return;
      lock (_disposeLock)
      {
         if (_disposed) return;
         if (disposing)
         {
            if (_lazyConnection.IsValueCreated)
            {
               try
               {
                  _lazyConnection.Value.Close();
                  _lazyConnection.Value.Dispose();
               }
               catch (Exception ex)
               {
                  Exception = ex;
               }
            }
         }
         _disposed = true;
      }
   }

   public void Dispose()
   {
      Dispose(true);
      GC.SuppressFinalize(this);
   }
}