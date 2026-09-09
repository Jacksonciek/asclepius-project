using System.Globalization;

using Efferent.HL7.V2;

namespace HL7.BBraun;

public class Message : Efferent.HL7.V2.Message
{
   private DateTime? _msgDateTime = null;

   public HL7MsgType MessageType { get; set; } = HL7MsgType.INVALID_TYPE;
   public string DateTimeFormat { get; set; } = StringConstants.DEFAULT_DATETIME_FORMAT;
   public HL7.BBraun.PIDSegment? PIDSegment { get; set; }
   public HL7.BBraun.OBRSegment? OBRSegment { get; set; }
   public List<HL7.BBraun.OBXSegment> OBXSegments { get; set; } = new List<HL7.BBraun.OBXSegment>();

   public bool IsValid { get; set; } = false;
   public HL7.BBraun.Exception? Exception { get; set; } = null;

   public Message(string message) : base(message)
   {
      try
      {
         if (this.ParseMessage())
         {
            this.MessageType = StringConstants.GetHL7MessageType(GetMSHFieldValue(9));
            this.MessageDateTime = GetMSHFieldValue(7);   // Message Date Time sent

            this.PIDSegment = new HL7.BBraun.PIDSegment(this);
            if (!this.PIDSegment.IsValid) throw this.PIDSegment.Exception!;

            this.OBRSegment = new HL7.BBraun.OBRSegment(this);
            if (!this.OBRSegment.IsValid)
               throw this.OBRSegment.Exception!;
            foreach (Segment? segment in this.Segments("OBX"))
            {
               this.OBXSegments.Add(new HL7.BBraun.OBXSegment(segment));
               if (!this.OBXSegments.Last().IsValid)
                  throw this.OBXSegments.Last().Exception!;
            }

            IsValid = true;
         }
      }
      catch (HL7.BBraun.Exception ex1) { this.Exception = ex1; }
      catch (Efferent.HL7.V2.HL7Exception ex2)
      {
         this.Exception = new HL7.BBraun.Exception(MessageConstants.AN_ERROR_OCCURED_WHILE_INITIALIZING_0, ex2, "the Message");
      }
      catch (System.Exception ex3)
      {
         this.Exception = new HL7.BBraun.Exception(MessageConstants.AN_ERROR_OCCURED_WHILE_INITIALIZING_0, ex3, "the Message");
      }
   }

   public string GetMSHFieldValue(int fieldNbr)
   {
      return this.Segments("MSH").Count == 0 ? string.Empty : this.Segments("MSH")[0].Fields(fieldNbr).Value;
   }

   public string? MessageDateTime
   {
      get => this._msgDateTime?.ToString(this.DateTimeFormat);
      set
      {
         // K indicate the time zone offset.
         // e.g. 20230630182224+0700 (2023-06-30 18:22:24 +07:00) --> K is +0700 (GMT+7)
         // e.g. 20230630182732+0000 (2023-06-30 18:27:32 +00:00) --> K is +0000 (UTC or GMT+0)
         if (DateTime.TryParseExact(value, "yyyyMMddHHmmssK", CultureInfo.InvariantCulture, DateTimeStyles.None, out DateTime dt))
            this._msgDateTime = dt;
      }
   }
}