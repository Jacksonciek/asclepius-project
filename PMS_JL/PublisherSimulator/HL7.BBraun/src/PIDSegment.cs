using Efferent.HL7.V2;

namespace HL7.BBraun;

public class PIDSegment : Efferent.HL7.V2.Segment
{
   public string? PatientIdList { get; set; }
   public string? PatientName { get; set; }
   public Boolean IsPatientIdUnknown { get; set; }

   public bool IsValid { get; set; } = false;
   public HL7.BBraun.Exception? Exception { get; set; } = null;

   public PIDSegment(Message? message) : base(message?.Segments(StringConstants.PID).FirstOrDefault()?.Encoding)
   {
      try
      {
         Segment? segment = message?.Segments(StringConstants.PID).FirstOrDefault();
         Name = segment?.Value.Substring(0, 3);
         Value = segment?.Value;

         this.PatientIdList = this.Fields(3).Value;
         this.PatientName = this.Fields(5).Value;
         this.IsPatientIdUnknown = this.Fields(31).Value == StringConstants.NO_PATIENT_ID;
         if (this.PatientName == StringConstants.UNKNOWN_PATIENT) this.PatientName = "UNKNOWN";

         this.IsValid = true;
      }
      catch (Exception ex)
      {
         this.Exception = new HL7.BBraun.Exception(MessageConstants.AN_ERROR_OCCURED_WHILE_INITIALIZING_0, ex, "the PID Segment");
      }
   }
}