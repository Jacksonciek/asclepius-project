namespace HL7.BBraun
{
   public class MessageTemplate
   {
      public string Code { get; }
      public string Message { get; }

      public MessageTemplate(string code, string message)
      {
         Code = code;
         Message = message;
      }
   }

   public static class MessageConstants
   {
      public static readonly MessageTemplate AN_ERROR_OCCURED = new("MSG00001", "An error occurred.");
      public static readonly MessageTemplate AN_ERROR_OCCURED_WHILE_INITIALIZING_0 = new("MSG00002", "An error occurred while initializing {0}.");
      public static readonly MessageTemplate PARSING_MESSAGE_ERROR = new("MSG00002", "Invalid HL7 message parsed.");

      public static string GetMessage(MessageTemplate msgTemplate, params object[] args)
      {
         return string.Format(msgTemplate.Message, args);
      }

      public static string GetCode(MessageTemplate msgTemplate)
      {
         return msgTemplate.Code;
      }
   }
}