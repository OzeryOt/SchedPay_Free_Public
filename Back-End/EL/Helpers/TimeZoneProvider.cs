using Microsoft.Extensions.Options;
using TimeZoneConverter;

namespace EL.Helpers
{
    public interface ITimeZoneProvider
    {
        TimeZoneInfo TimeZone { get; }
        string TimeZoneId { get; }
    }

    public sealed class TimeZoneProvider : ITimeZoneProvider
    {
        public TimeZoneInfo TimeZone { get; }
        public string TimeZoneId { get; }

        public TimeZoneProvider(IOptions<TimeOptions> opts)
        {
            var id = (opts.Value.DefaultTimeZoneId ?? "UTC").Trim();
            TimeZone = Resolve(id);
            TimeZoneId = TimeZone.Id;
        }

        static TimeZoneInfo Resolve(string id)
        {
            if (string.Equals(id, "UTC", StringComparison.OrdinalIgnoreCase))
                return TimeZoneInfo.Utc;

            if (TZConvert.TryGetTimeZoneInfo(id, out var tz))
                return tz;

            return TimeZoneInfo.Utc;
        }
    }
}
