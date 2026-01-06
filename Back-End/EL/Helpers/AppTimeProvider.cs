namespace EL.Helpers
{
    public interface IAppTimeProvider
    {
        DateTime UtcNow();
        DateTime LocalNow();

        DateTime ToUtc(DateTime localTime);
        DateTime ToLocal(DateTime utcTime);

        TimeZoneInfo Zone { get; }
    }

    public sealed class AppTimeProvider : IAppTimeProvider
    {
        public TimeZoneInfo Zone { get; }

        public AppTimeProvider(ITimeZoneProvider tz)
        {
            Zone = tz.TimeZone;
        }

        public DateTime UtcNow()
            => DateTime.UtcNow;

        public DateTime LocalNow()
            => TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, Zone);

        public DateTime ToUtc(DateTime localTime)
            => TimeZoneInfo.ConvertTimeToUtc(
                DateTime.SpecifyKind(localTime, DateTimeKind.Unspecified),
                Zone
            );

        public DateTime ToLocal(DateTime utcTime)
            => TimeZoneInfo.ConvertTimeFromUtc(
                DateTime.SpecifyKind(utcTime, DateTimeKind.Utc),
                Zone
            );
    }
}
