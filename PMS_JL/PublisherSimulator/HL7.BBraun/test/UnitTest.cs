//
// dotnet test --filter FullyQualifiedName~HL7.BBraun.Test.MessageTest.Test1 --configuration Debug --no-build --logger "console;verbosity=detailed"

using HL7.BBraun;

namespace HL7.BBraun.Test;

public class MessageTests
{
   private static class TestData
   {
      public static readonly string ValidHL7Message_PCD01 =
         "MSH|^~\\&|PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|BBRAUN|DOC_AM_TEST|BB1|20230630182224+0000||ORU^R01^ORU_R01|6382374614498176807|P|2.6|||AL|NE||ASCII|en^English^ISO639||IHE_PCD_001^IHE PCD^1.3.6.1.4.1.19376.1.6.4.1^ISO\r\n" +
         "PID|||HO2009001||^^^^^^U||||||||||||||||||||||||||N\r\n" +
         "OBR|1|5fb5aa81-16ca-11ee-846b-c0ee400d168f^PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|5fb5aa81-16ca-11ee-846b-c0ee400d168f^PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|Drug2^Drug2|||20230630182219+0000\r\n" +
         "OBX|1||70053^MDC_DEV_PUMP_INFUS_SYRINGE_MDS^MDC|1.0.0.0|||||||X|||||||P2449^^0012210000000000^EUI-64";
      public static readonly string ValidHL7Message_PCD01_PID_3_EQUALS_Y =
         "MSH|^~\\&|PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|BBRAUN|DOC_AM_TEST|BB1|20230630182224+0000||ORU^R01^ORU_R01|6382374614498176807|P|2.6|||AL|NE||ASCII|en^English^ISO639||IHE_PCD_001^IHE PCD^1.3.6.1.4.1.19376.1.6.4.1^ISO\r\n" +
         "PID|||HO2009001||^^^^^^U||||||||||||||||||||||||||Y\r\n" +
         "OBR|1|5fb5aa81-16ca-11ee-846b-c0ee400d168f^PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|5fb5aa81-16ca-11ee-846b-c0ee400d168f^PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|Drug2^Drug2|||20230630182219+0000\r\n" +
         "OBX|1||70053^MDC_DEV_PUMP_INFUS_SYRINGE_MDS^MDC|1.0.0.0|||||||X|||||||P2449^^0012210000000000^EUI-64";
      public static readonly string ValidHL7Message_PCD10 =
         "MSH|^~\\&|PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|BBRAUN|DOC_AM_TEST|BB1|20230630182149+0000||ORU^R42^ORU_R01|6382374610944232274|P|2.6|||AL|NE||ASCII|en^English^ISO639||IHE_PCD_010^IHE PCD^1.3.6.1.4.1.19376.1.6.4.10^ISO\r\n" +
         "PID|||HO2009001||^^^^^^U||||||||||||||||||||||||||N\r\n" +
         "OBR|1|1111|5fb5aa81-16ca-11ee-846b-c0ee400d168f^PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|Drug2^Drug2|||20230630182147+0000\r\n" +
         "OBX|1||70053^MDC_DEV_PUMP_INFUS_SYRINGE_MDS^MDC|1.0.0.0|||||||X|||||N0001||P2449^^0012210000000000^EUI-64";
      public static readonly string InvalidHL7Message = "MSH|^~\\&|HIS||||20230101120000||INVALID^MESSAGE|12345|P|2.4";
      public static readonly string InvalidHL7Message_PCD01_No_OBR_No_OBX =
         "MSH|^~\\&|PAT_DEVICE_BBRAUN^0012211839000001^EUI-64|BBRAUN|DOC_AM_TEST|BB1|20230630182224+0000||ORU^R01^ORU_R01|6382374614498176807|P|2.6|||AL|NE||ASCII|en^English^ISO639||IHE_PCD_001^IHE PCD^1.3.6.1.4.1.19376.1.6.4.1^ISO\r\n" +
         "PID|||HO2009001||^^^^^^U||||||||||||||||||||||||||N\r\n";
   }

   [Fact]
   public void Message_Constructor_VALID_HL7_MESSAGE_PCD01()
   {
      var message = new Message(TestData.ValidHL7Message_PCD01);

      // Assert
      Assert.True(message.IsValid, "Expected HL7 test message to be valid");
      Assert.Equal("PCD01", message.MessageType);
      Assert.NotNull(message.PIDSegment);
      Assert.False(message.PIDSegment.IsPatientIdUnknown, "Expected PID-3 to be 'N'");
      Assert.NotNull(message.OBRSegment);
      Assert.NotEmpty(message.OBXSegments);
      Assert.Null(message.Exception);
   }

   [Fact]
   public void Message_Constructor_VALID_HL7_MESSAGE_PCD10()
   {
      var message = new Message(TestData.ValidHL7Message_PCD10);

      // Assert
      Assert.True(message.IsValid, "Expected HL7 test message to be valid");
      Assert.Equal("PCD10", message.MessageType);
      Assert.NotNull(message.PIDSegment);
      Assert.False(message.PIDSegment.IsPatientIdUnknown, "Expected PID-3 to be 'N'");
      Assert.NotNull(message.OBRSegment);
      Assert.NotEmpty(message.OBXSegments);
      Assert.Null(message.Exception);
   }

   [Fact]
   public void Message_Constructor_INVALID_HL7_MESSAGE()
   {
      var message = new Message(TestData.InvalidHL7Message);

      // Assert
      Assert.False(message.IsValid, "Expected HL7 test message to be invalid");
      Assert.Equal(StringConstants.INVALID_TYPE, message.MessageType);
      Assert.Null(message.PIDSegment);
      Assert.Null(message.OBRSegment);
      Assert.Empty(message.OBXSegments);
      Assert.NotNull(message.Exception);
      Assert.Equal("MSG00002", message.Exception!.ErrorCode);
   }

   [Fact]
   public void Message_Constructor_VALID_HL7_MESSAGE_PCD01_PID_3_EQUALS_Y()
   {
      var message = new Message(TestData.ValidHL7Message_PCD01_PID_3_EQUALS_Y);

      // Assert
      Assert.True(message.IsValid, "Expected HL7 test message to be valid");
      Assert.Equal("PCD01", message.MessageType);
      Assert.NotNull(message.PIDSegment);
      Assert.True(message.PIDSegment.IsPatientIdUnknown, "Expected PID-3 to be 'Y'");
      Assert.NotNull(message.OBRSegment);
      Assert.NotEmpty(message.OBXSegments);
      Assert.Null(message.Exception);
   }
}