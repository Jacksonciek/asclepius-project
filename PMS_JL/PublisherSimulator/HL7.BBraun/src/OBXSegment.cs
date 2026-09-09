using Efferent.HL7.V2;

namespace HL7.BBraun;

public class OBXSegment : Efferent.HL7.V2.Segment
{
   public OBXIdCode ObservationIdentifier { get; set; } = OBXIdCode.UNKNOWN;
   public string ObservationValue { get; set; } = string.Empty;
   public string ObservationUnit { get; set; } = string.Empty;

   public bool IsValid { get; set; } = false;
   public HL7.BBraun.Exception? Exception { get; set; } = null;

   public OBXSegment(Segment? segment) : base(segment?.Encoding)
   {
      try
      {
         Name = segment?.Value.Substring(0, 3);
         Value = segment?.Value;
         this.ObservationIdentifier = StringConstants.GetOBXIdCode(this.Fields(3).Value);
         this.ObservationValue = StringConstants.GetOBXValCode(this.Fields(5).Value);
         this.ObservationUnit = StringConstants.GetOBXValCode(this.Fields(6).Value);

         this.IsValid = true;
      }
      catch (Exception ex)
      {
         this.Exception = new HL7.BBraun.Exception(MessageConstants.AN_ERROR_OCCURED_WHILE_INITIALIZING_0, ex, "the OBX Segment");
      }
   }
}