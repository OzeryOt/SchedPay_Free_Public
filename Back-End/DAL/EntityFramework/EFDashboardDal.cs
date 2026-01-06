using DAL.Abstract;
using DAL.Context;
using DAL.Services;
using DTO.Models;
using EL.Helpers;
using Microsoft.EntityFrameworkCore;

namespace DAL.EntityFramework
{
    public sealed class EFDashboardDal : GenericRep<ListModel.DashboardCardDto>, IDashboardDal
    {
        private readonly IAppTimeProvider _time;
        private readonly IResourceLocalizer _localizer;
        public EFDashboardDal(
            MainContext context, 
            IAppTimeProvider time, 
            IResourceLocalizer localizer) : base(context)
        {
            _time = time;
            _localizer = localizer;
        }

        public async Task<SuccessModel> GetDashboardList(CancellationToken ct = default)
        {
            var todayRange = DateRanges.Today(_time);
            var weekRange = DateRanges.Week(_time);
            var monthRange = DateRanges.Month(_time);
            var yearRange = DateRanges.Year(_time);

            var paidAllAggTask = _context.Installments.AsNoTracking()
                .Where(i => i.IsPaid && i.PaymentDate != null)
                .GroupBy(_ => 1)
                .Select(g => new
                {
                    FirstToday = g.Sum(i => i.InstallmentNo == 1 && i.PaymentDate >= todayRange.StartUtc
                    && i.PaymentDate < todayRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    FirstWeek = g.Sum(i => i.InstallmentNo == 1 && i.PaymentDate >= weekRange.StartUtc
                    && i.PaymentDate < weekRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    FirstMonth = g.Sum(i => i.InstallmentNo == 1 && i.PaymentDate >= monthRange.StartUtc
                    && i.PaymentDate < monthRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    FirstYear = g.Sum(i => i.InstallmentNo == 1 && i.PaymentDate >= yearRange.StartUtc
                    && i.PaymentDate < yearRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    FirstTotal = g.Sum(i => i.InstallmentNo == 1 ? (decimal?)i.Amount : 0m),

                    PaidToday = g.Sum(i => i.InstallmentNo > 1 && i.PaymentDate >= todayRange.StartUtc
                    && i.PaymentDate < todayRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    PaidWeek = g.Sum(i => i.InstallmentNo > 1 && i.PaymentDate >= weekRange.StartUtc
                    && i.PaymentDate < weekRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    PaidMonth = g.Sum(i => i.InstallmentNo > 1 && i.PaymentDate >= monthRange.StartUtc
                    && i.PaymentDate < monthRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    PaidYear = g.Sum(i => i.InstallmentNo > 1 && i.PaymentDate >= yearRange.StartUtc
                    && i.PaymentDate < yearRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    PaidTotal = g.Sum(i => i.InstallmentNo > 1 ? (decimal?)i.Amount : 0m),
                })
                .FirstOrDefaultAsync(ct);

            var dueAggTask = _context.Installments.AsNoTracking()
                .Where(i => !i.IsPaid)
                .GroupBy(_ => 1)
                .Select(g => new
                {
                    FirstToday = g.Sum(i => i.InstallmentNo == 1 && i.PayableDate >= todayRange.StartUtc
                    && i.PayableDate < todayRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    FirstWeek = g.Sum(i => i.InstallmentNo == 1 && i.PayableDate >= weekRange.StartUtc
                    && i.PayableDate < weekRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    FirstMonth = g.Sum(i => i.InstallmentNo == 1 && i.PayableDate >= monthRange.StartUtc
                    && i.PayableDate < monthRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    FirstYear = g.Sum(i => i.InstallmentNo == 1 && i.PayableDate >= yearRange.StartUtc
                    && i.PayableDate < yearRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    FirstTotal = g.Sum(i => i.InstallmentNo == 1 ? (decimal?)i.Amount : 0m),

                    Today = g.Sum(i => i.InstallmentNo > 1 && i.PayableDate >= todayRange.StartUtc
                    && i.PayableDate < todayRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    Week = g.Sum(i => i.InstallmentNo > 1 && i.PayableDate >= weekRange.StartUtc
                    && i.PayableDate < weekRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    Month = g.Sum(i => i.InstallmentNo > 1 && i.PayableDate >= monthRange.StartUtc
                    && i.PayableDate < monthRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    Year = g.Sum(i => i.InstallmentNo > 1 && i.PayableDate >= yearRange.StartUtc
                    && i.PayableDate < yearRange.EndUtcExclusive ? (decimal?)i.Amount : 0m),
                    Total = g.Sum(i => i.InstallmentNo > 1 ? (decimal?)i.Amount : 0m),
                })
                .FirstOrDefaultAsync(ct);

            var apptAggTask = _context.Appointments.AsNoTracking()
                .GroupBy(_ => 1)
                .Select(g => new
                {
                    Today = g.Count(a => a.AppointmentDate >= todayRange.StartUtc && a.AppointmentDate < todayRange.EndUtcExclusive),
                    Week = g.Count(a => a.AppointmentDate >= weekRange.StartUtc && a.AppointmentDate < weekRange.EndUtcExclusive),
                    Month = g.Count(a => a.AppointmentDate >= monthRange.StartUtc && a.AppointmentDate < monthRange.EndUtcExclusive),
                    Year = g.Count(a => a.AppointmentDate >= yearRange.StartUtc && a.AppointmentDate < yearRange.EndUtcExclusive)
                })
                .FirstOrDefaultAsync(ct);

            var appoSvcAggTask = _context.AppoServices.AsNoTracking()
                .GroupBy(_ => 1)
                .Select(g => new
                {
                    TodayCount = g.Sum(x => x.CreatedAt >= todayRange.StartUtc && x.CreatedAt < todayRange.EndUtcExclusive ? (int?)x.Count : 0),
                    WeekCount = g.Sum(x => x.CreatedAt >= weekRange.StartUtc && x.CreatedAt < weekRange.EndUtcExclusive ? (int?)x.Count : 0),
                    MonthCount = g.Sum(x => x.CreatedAt >= monthRange.StartUtc && x.CreatedAt < monthRange.EndUtcExclusive ? (int?)x.Count : 0),
                    YearCount = g.Sum(x => x.CreatedAt >= yearRange.StartUtc && x.CreatedAt < yearRange.EndUtcExclusive ? (int?)x.Count : 0),

                    TodayDistinct = g.Where(x => x.CreatedAt >= todayRange.StartUtc && x.CreatedAt < todayRange.EndUtcExclusive)
                    .Select(x => x.ServiceKey).Distinct().Count(),
                    WeekDistinct = g.Where(x => x.CreatedAt >= weekRange.StartUtc && x.CreatedAt < weekRange.EndUtcExclusive)
                    .Select(x => x.ServiceKey).Distinct().Count(),
                    MonthDistinct = g.Where(x => x.CreatedAt >= monthRange.StartUtc && x.CreatedAt < monthRange.EndUtcExclusive)
                    .Select(x => x.ServiceKey).Distinct().Count(),
                    YearDistinct = g.Where(x => x.CreatedAt >= yearRange.StartUtc && x.CreatedAt < yearRange.EndUtcExclusive)
                    .Select(x => x.ServiceKey).Distinct().Count()
                })
                .FirstOrDefaultAsync(ct);

            await Task.WhenAll(paidAllAggTask, dueAggTask, apptAggTask, appoSvcAggTask).ConfigureAwait(false);

            var paidAll = paidAllAggTask.Result;
            var due = dueAggTask.Result;
            var appt = apptAggTask.Result;
            var svc = appoSvcAggTask.Result;

            var todayCards = new List<ListModel.DashboardCardDto>
            {
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.TodayFirstPayment,
                    Title = $"{_localizer.Localize("Time.Today")} {_localizer.Localize("Dashboard.Metric.FirstPayment")}",
                    Value = paidAll?.FirstToday ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.TodayFirstPaymentMissing,
                    Title = $"{_localizer.Localize("Time.Today")} {_localizer.Localize("Dashboard.Metric.UnpaidFirstPayment")}",
                    Value = due?.FirstToday ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.TodayPayment,
                    Title = $"{_localizer.Localize("Time.Today")} {_localizer.Localize("Dashboard.Metric.Collected")}",
                    Value = paidAll?.PaidToday ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.TodayDue,
                    Title = $"{_localizer.Localize("Time.Today")} {_localizer.Localize("Dashboard.Metric.Pending")}",
                    Value = due?.Today ?? 0m
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.TodayAppointmentCount,
                    Title = $"{_localizer.Localize("Time.Today")} {_localizer.Localize("Dashboard.Metric.AppointmentCount")}",
                    Value = appt?.Today ?? 0
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.TodayAppoServiceCount,
                    Title = $"{_localizer.Localize("Time.Today")} {_localizer.Localize("Dashboard.Metric.ServiceAdded")}",
                    Value = svc?.TodayCount ?? 0
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.TodayDistinctServiceCount,
                    Title = $"{_localizer.Localize("Time.Today")} {_localizer.Localize("Dashboard.Metric.DistinctService")}",
                    Value = svc?.TodayDistinct ?? 0
                }
            };

            var thisWeek = new List<ListModel.DashboardCardDto>
            {
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.WeekFirstPayment,
                    Title = $"{_localizer.Localize("Time.ThisWeek")} {_localizer.Localize("Dashboard.Metric.FirstPayment")}",
                    Value = paidAll?.FirstWeek ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.WeekFirstPaymentMissing,
                    Title = $"{_localizer.Localize("Time.ThisWeek")} {_localizer.Localize("Dashboard.Metric.UnpaidFirstPayment")}",
                    Value = due?.FirstWeek ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.WeekPayment,
                    Title = $"{_localizer.Localize("Time.ThisWeek")} {_localizer.Localize("Dashboard.Metric.Collected")}",
                    Value = paidAll?.PaidWeek ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.WeekDue,
                    Title = $"{_localizer.Localize("Time.ThisWeek")} {_localizer.Localize("Dashboard.Metric.Pending")}",
                    Value = due?.Week ?? 0m
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.WeekAppointmentCount,
                    Title = $"{_localizer.Localize("Time.ThisWeek")} {_localizer.Localize("Dashboard.Metric.AppointmentCount")}",
                    Value = appt?.Week ?? 0
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.WeekAppoServiceCount,
                    Title = $"{_localizer.Localize("Time.ThisWeek")} {_localizer.Localize("Dashboard.Metric.ServiceAdded")}",
                    Value = svc?.WeekCount ?? 0
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.WeekDistinctServiceCount,
                    Title = $"{_localizer.Localize("Time.ThisWeek")} {_localizer.Localize("Dashboard.Metric.DistinctService")}",
                    Value = svc?.WeekDistinct ?? 0
                }
            };

            var thisMonth = new List<ListModel.DashboardCardDto>
            {
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.MonthFirstPayment,
                    Title = $"{_localizer.Localize("Time.ThisMonth")} {_localizer.Localize("Dashboard.Metric.FirstPayment")}",
                    Value = paidAll?.FirstMonth ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.MonthFirstPaymentMissing,
                    Title = $"{_localizer.Localize("Time.ThisMonth")} {_localizer.Localize("Dashboard.Metric.UnpaidFirstPayment")}",
                    Value = due?.FirstMonth ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.MonthPayment,
                    Title = $"{_localizer.Localize("Time.ThisMonth")} {_localizer.Localize("Dashboard.Metric.Collected")}",
                    Value = paidAll?.PaidMonth ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.MonthDue,
                    Title = $"{_localizer.Localize("Time.ThisMonth")} {_localizer.Localize("Dashboard.Metric.Pending")}",
                    Value = due?.Month ?? 0m
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.MonthAppointmentCount,
                    Title = $"{_localizer.Localize("Time.ThisMonth")} {_localizer.Localize("Dashboard.Metric.AppointmentCount")}",
                    Value = appt?.Month ?? 0
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.MonthAppoServiceCount,
                    Title = $"{_localizer.Localize("Time.ThisMonth")} {_localizer.Localize("Dashboard.Metric.ServiceAdded")}",
                    Value = svc?.MonthCount ?? 0
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.MonthDistinctServiceCount,
                    Title = $"{_localizer.Localize("Time.ThisMonth")} {_localizer.Localize("Dashboard.Metric.DistinctService")}",
                    Value = svc?.MonthDistinct ?? 0
                }
            };

            var thisYear = new List<ListModel.DashboardCardDto>
            {
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.YearFirstPayment,
                    Title = $"{_localizer.Localize("Time.ThisYear")} {_localizer.Localize("Dashboard.Metric.FirstPayment")}",
                    Value = paidAll?.FirstYear ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.YearFirstPaymentMissing,
                    Title = $"{_localizer.Localize("Time.ThisYear")} {_localizer.Localize("Dashboard.Metric.UnpaidFirstPayment")}",
                    Value = due?.FirstYear ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.YearPayment,
                    Title = $"{_localizer.Localize("Time.ThisYear")} {_localizer.Localize("Dashboard.Metric.Collected")}",
                    Value = paidAll?.PaidYear ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.YearDue,
                    Title = $"{_localizer.Localize("Time.ThisYear")} {_localizer.Localize("Dashboard.Metric.Pending")}",
                    Value = due?.Year ?? 0m
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.YearAppointmentCount,
                    Title = $"{_localizer.Localize("Time.ThisYear")} {_localizer.Localize("Dashboard.Metric.AppointmentCount")}",
                    Value = appt?.Year ?? 0
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.YearAppoServiceCount,
                    Title = $"{_localizer.Localize("Time.ThisYear")} {_localizer.Localize("Dashboard.Metric.ServiceAdded")}",
                    Value = svc?.YearCount ?? 0
                },
                new ListModel.DashboardCountCard
                {
                    Code = EnumModel.DashboardMetricCode.YearDistinctServiceCount,
                    Title = $"{_localizer.Localize("Time.ThisYear")} {_localizer.Localize("Dashboard.Metric.DistinctService")}",
                    Value = svc?.YearDistinct ?? 0
                }
            };

            var total = new List<ListModel.DashboardCardDto>
            {
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.TotalFirstPayment,
                    Title = $"{_localizer.Localize("Time.Total")} {_localizer.Localize("Dashboard.Metric.FirstPayment")}",
                    Value = paidAll?.FirstTotal ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.TotalFirstPaymentMissing,
                    Title = $"{_localizer.Localize("Time.Total")} {_localizer.Localize("Dashboard.Metric.UnpaidFirstPayment")}",
                    Value = due?.FirstTotal ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.TotalPayment,
                    Title = $"{_localizer.Localize("Time.Total")} {_localizer.Localize("Dashboard.Metric.Collected")}",
                    Value = paidAll?.PaidTotal ?? 0m
                },
                new ListModel.DashboardMoneyCard
                {
                    Code = EnumModel.DashboardMetricCode.TotalDue,
                    Title = $"{_localizer.Localize("Time.Total")} {_localizer.Localize("Dashboard.Metric.Pending")}",
                    Value = due?.Total ?? 0m
                }
            };

            return SuccessModel.IsSuccess(_localizer.Localize("Dashboard.Fetch.Success"), new
            {
                Today = todayCards,
                ThisWeek = thisWeek,
                ThisMonth = thisMonth,
                ThisYear = thisYear,
                Total = total
            });
        }
    }

    public readonly record struct UtcRange(DateTime StartUtc, DateTime EndUtcExclusive);

    public static class DateRanges
    {
        public static UtcRange Today(IAppTimeProvider time)
        {
            var localNow = time.LocalNow();
            var startLocal = localNow.Date;
            var endLocal = startLocal.AddDays(1);

            return new UtcRange(time.ToUtc(startLocal), time.ToUtc(endLocal));
        }

        public static UtcRange Week(IAppTimeProvider time, DayOfWeek weekStart = DayOfWeek.Monday)
        {
            var localNow = time.LocalNow();
            var localDate = localNow.Date;

            var diff = (7 + (localDate.DayOfWeek - weekStart)) % 7;
            var startLocal = localDate.AddDays(-diff);
            var endLocal = startLocal.AddDays(7);

            return new UtcRange(time.ToUtc(startLocal), time.ToUtc(endLocal));
        }

        public static UtcRange Month(IAppTimeProvider time)
        {
            var localNow = time.LocalNow();
            var startLocal = new DateTime(localNow.Year, localNow.Month, 1);
            var endLocal = startLocal.AddMonths(1);

            return new UtcRange(time.ToUtc(startLocal), time.ToUtc(endLocal));
        }

        public static UtcRange Year(IAppTimeProvider time)
        {
            var localNow = time.LocalNow();
            var startLocal = new DateTime(localNow.Year, 1, 1);
            var endLocal = startLocal.AddYears(1);

            return new UtcRange(time.ToUtc(startLocal), time.ToUtc(endLocal));
        }
    }
}
