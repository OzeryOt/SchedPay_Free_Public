namespace DTO.Models
{
    public class EnumModel
    {
        public enum DashboardMetricCode
        {
            TodayFirstPayment,
            TodayFirstPaymentMissing,
            TodayPayment,
            TodayDue,
            TodayAppointmentCount,
            TodayAppoServiceCount,
            TodayDistinctServiceCount,

            WeekFirstPayment,
            WeekFirstPaymentMissing,
            WeekPayment,
            WeekDue,
            WeekAppointmentCount,
            WeekAppoServiceCount,
            WeekDistinctServiceCount,

            MonthFirstPayment,
            MonthFirstPaymentMissing,
            MonthPayment,
            MonthDue,
            MonthAppointmentCount,
            MonthAppoServiceCount,
            MonthDistinctServiceCount,

            YearFirstPayment,
            YearFirstPaymentMissing,
            YearPayment,
            YearDue,
            YearAppointmentCount,
            YearAppoServiceCount,
            YearDistinctServiceCount,

            TotalFirstPayment,
            TotalFirstPaymentMissing,
            TotalPayment,
            TotalDue
        }

        public enum InstallmentUpcomingFilterType
        {
            Daily,
            Weekly,
            Monthly,
            Quarterly,
            SemiAnnual,
            Yearly
        }
    }
}
