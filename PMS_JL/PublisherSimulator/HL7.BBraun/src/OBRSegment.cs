using System.Globalization;

using Efferent.HL7.V2;

namespace HL7.BBraun;

public class OBRSegment : Efferent.HL7.V2.Segment
{
   private readonly string? _dtFormat;
   private DateTime? _observationDateTime = null;

   public Dictionary<string, string?>? PlacerOrderNumber { get; set; }
   public Dictionary<string, string?>? FillerOrderNumber { get; set; }
   public string? UniversalServiceId { get; set; }

   public bool IsValid { get; set; } = false;
   public HL7.BBraun.Exception? Exception { get; set; } = null;

   public OBRSegment(Message? message) : base(message?.Segments(StringConstants.OBR).FirstOrDefault()?.Encoding)
   {
      try
      {
         Segment? segment = message?.Segments(StringConstants.OBR).FirstOrDefault();
         Name = segment?.Value.Substring(0, 3);
         Value = segment?.Value;
         this._dtFormat = message?.DateTimeFormat;

         var placerOrderNumberComponents = this.Fields(2).Value.Split('^');
         this.PlacerOrderNumber = new Dictionary<string, string?>
         {
            { "OrderUID", placerOrderNumberComponents.ElementAtOrDefault(0) },
            { "AppId1", placerOrderNumberComponents.ElementAtOrDefault(1) },
            { "AppId2", placerOrderNumberComponents.ElementAtOrDefault(2) },
            { "AppId3", placerOrderNumberComponents.ElementAtOrDefault(3) }
         };

         var fillerOrderNumberComponents = this.Fields(3).Value.Split('^');
         this.FillerOrderNumber = new Dictionary<string, string?>
         {
            { "OrderUID", fillerOrderNumberComponents.ElementAtOrDefault(0) },
            { "AppId1", fillerOrderNumberComponents.ElementAtOrDefault(1) },
            { "AppId2", fillerOrderNumberComponents.ElementAtOrDefault(2) },
            { "AppId3", fillerOrderNumberComponents.ElementAtOrDefault(3) }
         };

         this.UniversalServiceId = this.Fields(4).Value;
         this.ObservationDateTime = this.Fields(7).Value;

         this.IsValid = true;
      }
      catch (Exception ex)
      {
         this.Exception = new HL7.BBraun.Exception(MessageConstants.AN_ERROR_OCCURED_WHILE_INITIALIZING_0, ex, "the OBR Segment");
      }
   }

   public string? ObservationDateTime
   {
      get => this._observationDateTime?.ToString(this._dtFormat ?? StringConstants.DEFAULT_DATETIME_FORMAT);
      set
      {
         if (DateTime.TryParseExact(value, "yyyyMMddHHmmssK", CultureInfo.InvariantCulture, DateTimeStyles.None, out DateTime parsedDateTime))
         {
            this._observationDateTime = parsedDateTime;
         }
      }
   }
}