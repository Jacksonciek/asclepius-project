using System;

namespace HL7.BBraun
{
   public class Exception : System.Exception
   {
      public string? ErrorCode { get; set; }

      public Exception(string message, System.Exception? inner = null)
          : base(string.IsNullOrEmpty(message) ? MessageConstants.AN_ERROR_OCCURED.Message : message, inner)
      {
      }

      public Exception(string message, string code, System.Exception? inner = null)
         : base(string.IsNullOrEmpty(message) ? MessageConstants.AN_ERROR_OCCURED.Message : message, inner)
      {
         if (string.IsNullOrEmpty(code) && string.IsNullOrEmpty(message))
            this.ErrorCode = MessageConstants.AN_ERROR_OCCURED.Code;
         else if (string.IsNullOrEmpty(code))
            this.ErrorCode = "";
         else this.ErrorCode = code;
      }

      public Exception(MessageTemplate messageTemplate, System.Exception? inner = null, params object[] args)
         : base(messageTemplate == null ? MessageConstants.AN_ERROR_OCCURED.Message : string.Format(messageTemplate.Message, args), inner)
      {
         if (messageTemplate == null)
            this.ErrorCode = MessageConstants.AN_ERROR_OCCURED.Code;
         else this.ErrorCode = messageTemplate.Code;
      }

      public override string ToString()
      {
         return this.ErrorCode + ": " + Message;
      }
   }
}
