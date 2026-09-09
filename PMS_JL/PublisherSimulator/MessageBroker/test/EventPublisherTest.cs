using System;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Moq;
using RabbitMQ.Client;
using Xunit;
using MessageBroker;

public class EventPublisherTest : IDisposable
{
   private readonly Mock<IConnection> _mockConnection;
   private readonly Mock<IModel> _mockChannel;

   private static class TestData
   {
      public static readonly string ExchangeName = "test-exchange";
      public static readonly string ExchangeTypeDirect = ExchangeType.Direct;
      public static readonly string RoutingKey = "test-routing";
   }

   public EventPublisherTest()
   {
      _mockConnection = new Mock<IConnection>();
      _mockChannel = new Mock<IModel>();
      _mockConnection.Setup(c => c.CreateModel()).Returns(_mockChannel.Object);
   }

   [Fact]
   public void Create_WithValidParameters_ShouldReturnInitializedInstance()
   {
      // Act
      var publisher = EventPublisher.Create(_mockConnection.Object, TestData.ExchangeName, TestData.ExchangeTypeDirect);

      // Assert
      Assert.NotNull(publisher);
      Assert.True(publisher.IsInitialized);
      Assert.Null(publisher.Exception);
   }

   [Fact]
   public void Create_WithNullConnection_ShouldReturnNull()
   {
      // Act
      var publisher = EventPublisher.Create(null!, TestData.ExchangeName, TestData.ExchangeTypeDirect);

      // Assert
      Assert.Null(publisher);
   }

   [Fact]
   public void Create_WithEmptyExchangeName_ShouldReturnNull()
   {
      // Act
      var publisher = EventPublisher.Create(_mockConnection.Object, "", TestData.ExchangeTypeDirect);

      // Assert
      Assert.Null(publisher);
   }

   [Fact]
   public void Create_WithEmptyExchangeType_ShouldReturnNull()
   {
      var publisher = EventPublisher.Create(_mockConnection.Object, TestData.ExchangeName, "");
      Assert.Null(publisher);
   }

   [Fact]
   public async Task PublishAsync_WhenNotInitialized_ShouldSetException()
   {
      var publisher = EventPublisher.Create(null!, TestData.ExchangeName, TestData.ExchangeTypeDirect);
      Assert.Null(publisher); // Ensuring publisher is null

      // We create an uninitialized publisher manually to test this case
      var uninitializedPublisher = (EventPublisher)Activator.CreateInstance(typeof(EventPublisher), true)!;
      uninitializedPublisher.GetType().GetProperty("IsInitialized")!.SetValue(uninitializedPublisher, false);

      await uninitializedPublisher.PublishAsync(TestData.RoutingKey, "test-message");

      Assert.False(uninitializedPublisher.LastPublishSucceeded);
      Assert.IsType<InvalidOperationException>(uninitializedPublisher.Exception);
   }

   [Fact]
   public async Task PublishAsync_ShouldPublishMessageAndSetFlags()
   {
      // Arrange
      var publisher = EventPublisher.Create(_mockConnection.Object, TestData.ExchangeName, TestData.ExchangeTypeDirect);

      // Act
      await publisher.PublishAsync(TestData.RoutingKey, "test-message");

      Assert.True(publisher.LastPublishSucceeded);
      Assert.Null(publisher.Exception);
   }

   [Fact]
   public void Dispose_ShouldDisposeChannelAndSemaphore()
   {
      // Arrange
      var publisher = EventPublisher.Create(_mockConnection.Object, TestData.ExchangeName, TestData.ExchangeTypeDirect);

      // Act
      publisher.Dispose();

      // Assert
      _mockChannel.Verify(c => c.Dispose(), Times.Once);
   }

   public void Dispose()
   {
      // Cleanup if necessary
   }
}