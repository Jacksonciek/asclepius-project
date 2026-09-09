using System;

using Microsoft.VisualStudio.TestPlatform.Utilities;

using RabbitMQ.Client;
using RabbitMQ.Client.Exceptions;

using Xunit;

namespace MessageBroker.Test
{
   public class RabbitMQConnectionTests : IDisposable
   {
      private readonly RabbitMQConnection _rabbitMQConnection;

      private static class TestData
      {
         public static readonly string HostName = "localhost";
         public static readonly string UnknownHostName = "unknown-host";
         public static readonly int Port = 5672;
      }

      public RabbitMQConnectionTests()
      {
         _rabbitMQConnection = new RabbitMQConnection(TestData.HostName, TestData.Port);
      }

      [Fact]
      public void GetConnection_ShouldReturnConnection_WhenNotDisposed()
      {
         var connection = _rabbitMQConnection.GetConnection();
         Assert.True(connection != null, "Connection is null, expected not null.");
         Assert.True(_rabbitMQConnection.Exception == null, "Exception was thrown, expected no exception.");
         Assert.IsAssignableFrom<IConnection>(connection);
      }

      [Fact]
      public void GetConnection_ShouldThrowObjectDisposedException_WhenDisposed()
      {
         _rabbitMQConnection.Dispose();
         Assert.Throws<ObjectDisposedException>(() => _rabbitMQConnection.GetConnection());
      }

      [Fact]
      public void GetConnection_Exception_ShouldBeSet_WhenConnectionFails()
      {
         var faultyConnection = new RabbitMQConnection(TestData.UnknownHostName, TestData.Port);
         var connection = faultyConnection.GetConnection();
         Assert.True(faultyConnection.Exception != null, "No exception was thrown, expected exception was thrown.");
      }

      [Fact]
      public void Dispose_ShouldDisposeConnection_WhenCalled()
      {
         var connection = _rabbitMQConnection.GetConnection();
         _rabbitMQConnection.Dispose();
         Assert.True(_rabbitMQConnection.Exception == null, "Exception was thrown, expected no exception.");
         Assert.Throws<ObjectDisposedException>(() => _rabbitMQConnection.GetConnection());
      }

      [Fact]
      public void Dispose_ShouldNotThrowException_WhenCalledMultipleTimes()
      {
         _rabbitMQConnection.Dispose();
         var exception = Record.Exception(() => _rabbitMQConnection.Dispose());
         Assert.Null(exception);
      }

      public void Dispose()
      {
         _rabbitMQConnection.Dispose();
      }
   }
}