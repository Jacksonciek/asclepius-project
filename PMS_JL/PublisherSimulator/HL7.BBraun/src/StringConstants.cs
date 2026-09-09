namespace HL7.BBraun
{
   public enum HL7MsgType
   {
      INVALID_TYPE,
      PCD01,
      PCD03,
      PCD10
   }

   public enum OBXIdCode
   {
      UNKNOWN,
      PUMP_INFUSE_DEVICE_INFUSOMAT,
      PUMP_INFUSE_DEVICE_PERFUSOR,
      MANUFACTURER_MODEL,
      DEVICE_UNIQUE_ID,
      INFUSION_EVENT,
      PUMP_INFUSING_STATUS,
      RUNNING_RATE,
      PROGRAMMED_RATE,
      DOSE_RATE,
      DRUG_NAME,
      DRUG_CONCENTRATION,
      PROGRAMMED_DELIVERY_TIME_FOR_INFUSION,
      TIME_REMAINING_FOR_INFUSION,
      PATIENT_WEIGHT,
      PATIENT_HEIGHT,
      PUMP_PROGRAM_DELIVERY_MODE,
      PUMP_CURRENT_DELIVERY_STATUS,
      PUMP_NOT_DELIVERING_REASON,
      SYRINGE_SIZE,
      SYRINGE_VOLUME_REMAINING,
      SYRINGE_MANUFACTURER
   }

   public enum OBXValCode
   {
      UNKNOWN,
      PUMP_DELIVERY_START,
      PUMP_DELIVERY_STOP,
      PUMP_DELIVERY_COMPLETE,
      COMM_STATUS_CHANGE,
      PUMP_VOLUME_COUNTERS_CLEARED,
      PUMP_IS_INFUSING,
      PUMP_IS_NOT_INFUSING,
      PUMP_PROGRAM_DELIVERY_MODE_CONTINUOUS,
      PUMP_DELIVERY_STATUS_NOT_DELIVERING,
      PUMP_DELIVERY_STATUS_DELIVERING,
      PUMP_DELIVERY_STATUS_KVO,
      PUMP_DELIVERY_STATUS_FLUSHING,
      PUMP_DELIVERY_STATUS_TRANSITIONING,
      PUMP_STOPPED_POWERED_OFF,
      PUMP_STOPPED_STANDBY,
      PUMP_STOPPED_ALARMING,
      PUMP_STOPPED_PRIMING,
      PUMP_STOPPED_NOT_SPECIFIED
   }

   public static class StringConstants
   {
      public const string DEFAULT_DATETIME_FORMAT = "yyyy-MM-dd HH:mm:ss";

      public const string INVALID_TYPE = "InvalidType";
      public const string UNKNOWN_PATIENT = "^^^^^^U";
      public const string NO_PATIENT_ID = "Y";
      public const string PID = "PID";
      public const string OBR = "OBR";
      public const string OBX = "OBX";

      public static readonly Dictionary<string, HL7MsgType> HL7MessageType = new()
        {
            { "ORU^R01^ORU_R01", HL7MsgType.PCD01 },
            { "RGV^O15^RGV_O15", HL7MsgType.PCD03 },
            { "ORU^R42^ORU_R01", HL7MsgType.PCD10 }
        };

      public static readonly Dictionary<string, OBXIdCode> OBXIdentifierCode = new()
        {
            { "70049^MDC_DEV_PUMP_INFUS_LVP_MDS^MDC", OBXIdCode.PUMP_INFUSE_DEVICE_INFUSOMAT},
            { "70053^MDC_DEV_PUMP_INFUS_SYRINGE_MDS^MDC", OBXIdCode.PUMP_INFUSE_DEVICE_PERFUSOR},
            { "67880^MDC_ATTR_ID_MODEL^MDC", OBXIdCode.MANUFACTURER_MODEL },
            { "67972^MDC_ATTR_SYS_ID^MDC", OBXIdCode.DEVICE_UNIQUE_ID },
            { "68487^MDC_ATTR_EVT_COND^MDC", OBXIdCode.INFUSION_EVENT },
            { "184519^MDC_PUMP_INFUSING_STATUS^MDC", OBXIdCode.PUMP_INFUSING_STATUS },
            { "158014^MDC_FLOW_FLUID_PUMP_CURRENT^MDC", OBXIdCode.RUNNING_RATE },
            { "16935000^MDC_FLOW_FLUID_PUMP_SETTING^MDC", OBXIdCode.PROGRAMMED_RATE },
            { "157924^MDC_RATE_DOSE^MDC", OBXIdCode.DOSE_RATE },
            { "184514^MDC_DRUG_NAME_LABEL^MDC", OBXIdCode.DRUG_NAME },
            { "157760^MDC_CONC_DRUG^MDC", OBXIdCode.DRUG_CONCENTRATION },
            { "157996^MDC_TIME_PD_PROG^MDC", OBXIdCode.PROGRAMMED_DELIVERY_TIME_FOR_INFUSION },
            { "157916^MDC_TIME_PD_REMAIN^MDC", OBXIdCode.TIME_REMAINING_FOR_INFUSION },
            { "68063^MDC_ATTR_PT_WEIGHT^MDC", OBXIdCode.PATIENT_WEIGHT },
            { "68060^MDC_ATTR_PT_HEIGHT^MDC", OBXIdCode.PATIENT_HEIGHT },
            { "158008^MDC_PUMP_PROGRAM_DELIVERY_MODE^MDC", OBXIdCode.PUMP_PROGRAM_DELIVERY_MODE },
            { "158005^MDC_PUMP_CURRENT_DELIVERY_STATUS^MDC", OBXIdCode.PUMP_CURRENT_DELIVERY_STATUS },
            { "158006^MDC_PUMP_NOT_DELIVERING_REASON^MDC", OBXIdCode.PUMP_NOT_DELIVERING_REASON },
            { "157880^MDC_VOL_SYRINGE^MDC", OBXIdCode.SYRINGE_SIZE },
            { "157984^MDC_VOL_SYRINGE_ACTUAL^MDC", OBXIdCode.SYRINGE_VOLUME_REMAINING },
            { "184488^MDC_SYRINGE_MANUFACTURER^MDC", OBXIdCode.SYRINGE_MANUFACTURER}
        };

      public static readonly Dictionary<string, OBXValCode> OBXValueCode = new()
        {
            { "197288^MDC_EVT_PUMP_DELIV_START^MDC", OBXValCode.PUMP_DELIVERY_START},
            { "197290^MDC_EVT_PUMP_DELIV_STOP^MDC", OBXValCode.PUMP_DELIVERY_STOP},
            { "197292^MDC_EVT_PUMP_DELIV_COMP^MDC", OBXValCode.PUMP_DELIVERY_COMPLETE },
            { "197294^MDC_EVT_COMM_STATUS_CHANGE^MDC", OBXValCode.COMM_STATUS_CHANGE },
            { "197306^MDC_EVT_PUMP_VOL_COUNTERS_CLEARED^MDC", OBXValCode.PUMP_VOLUME_COUNTERS_CLEARED },
            { "^pump-status-infusing", OBXValCode.PUMP_IS_INFUSING},
            { "^pump-status-not-infusing", OBXValCode.PUMP_IS_NOT_INFUSING },
            { "^pump-program-delivery-mode-continuous", OBXValCode.PUMP_PROGRAM_DELIVERY_MODE_CONTINUOUS},
            { "^pump-delivery-status-not-delivering", OBXValCode.PUMP_DELIVERY_STATUS_NOT_DELIVERING },
            { "^pump-delivery-status-delivering", OBXValCode.PUMP_DELIVERY_STATUS_DELIVERING },
            { "^pump-delivery-status-kvo", OBXValCode.PUMP_DELIVERY_STATUS_KVO },
            {"^pump-delivery-status-flushing", OBXValCode.PUMP_DELIVERY_STATUS_FLUSHING },
            {"^pump-delivery-status-transitioning", OBXValCode.PUMP_DELIVERY_STATUS_TRANSITIONING },
            { "^pump-stopped-powered-off", OBXValCode.PUMP_STOPPED_POWERED_OFF },
            { "^pump-stopped-standby", OBXValCode.PUMP_STOPPED_STANDBY },
            { "^pump-stopped-alarming", OBXValCode.PUMP_STOPPED_ALARMING },
            { "^pump-stopped-priming", OBXValCode.PUMP_STOPPED_PRIMING },
            { "^pump-stopped-not-specified", OBXValCode.PUMP_STOPPED_NOT_SPECIFIED }
        };

      public static HL7MsgType GetHL7MessageType(string key)
      {
         return HL7MessageType.TryGetValue(key, out HL7MsgType messageType)
            ? messageType
            : HL7MsgType.INVALID_TYPE;
      }

      public static OBXIdCode GetOBXIdCode(string key)
      {
         return OBXIdentifierCode.TryGetValue(key, out OBXIdCode obxIdCode)
            ? obxIdCode
            : OBXIdCode.UNKNOWN;
      }

      public static string GetOBXValCode(string key)
      {
         return OBXValueCode.TryGetValue(key, out OBXValCode obxValCode)
            ? obxValCode.ToString()
            : key;
      }
   }
}