using DAL.Context;
using EL.Concrete;
using EL.Helpers;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace API.Bootstrap
{
    public sealed class DbBootstrapper
    {
        private readonly MainContext _db;
        private readonly IConfiguration _config;
        private readonly IAppTimeProvider _time;

        public DbBootstrapper(
            MainContext db, 
            IConfiguration config, 
            IAppTimeProvider time)
        {
            _db = db;
            _config = config;
            _time = time;
        }

        public Task MigrateAsync(CancellationToken ct = default)
        {
            return _db.Database.MigrateAsync(ct);
        }

        public async Task SeedDevelopmentAsync(CancellationToken ct = default)
        {
            var opt = new DevSeedOptions();
            _config.GetSection("DevSeed").Bind(opt);

            if (!opt.Enabled)
                return;

            if (opt.OnlyIfDatabaseEmpty)
            {
                var any = await _db.Customers.AsNoTracking().AnyAsync(ct)
                          || await _db.Services.AsNoTracking().AnyAsync(ct)
                          || await _db.Appointments.AsNoTracking().AnyAsync(ct)
                          || await _db.Sales.AsNoTracking().AnyAsync(ct)
                          || await _db.Installments.AsNoTracking().AnyAsync(ct);

                if (any) return;
            }

            var rng = Random.Shared;
            var now = _time.UtcNow();

            var customers = BuildCustomers(opt.Customers, rng);
            var services = BuildServices(opt.Services, rng);

            var serviceByKey = services.ToDictionary(x => x.Key);

            await using var tx = await _db.Database.BeginTransactionAsync(ct);
            try
            {
                await _db.Customers.AddRangeAsync(customers, ct);
                await _db.Services.AddRangeAsync(services, ct);
                await _db.SaveChangesAsync(ct);

                var serviceKeys = services.Select(s => s.Key).ToList();

                var appointments = new List<Appointment>(customers.Count * Math.Max(1, opt.AppointmentsPerCustomer));
                var appoServices = new List<AppoService>(appointments.Capacity * Math.Max(1, opt.MaxServicesPerAppointment));
                var sales = new List<Sale>();
                var installments = new List<Installment>();

                const double fullyPaidSaleRatio = 0.20; 

                foreach (var c in customers)
                {
                    for (var i = 0; i < Math.Max(0, opt.AppointmentsPerCustomer); i++)
                    {
                        var apptDate = now.Date.AddDays(rng.Next(-45, 45)).AddHours(rng.Next(9, 20));

                        var appt = new Appointment
                        {
                            Title = $"Test Appointment {Guid.NewGuid():N}".Substring(0, 22),
                            CustomerKey = c.Key,
                            AppointmentDate = apptDate,
                            Note = rng.Next(0, 10) > 7 ? "Seed note" : null,
                        };

                        appointments.Add(appt);

                        var takeSvc = Math.Max(1, rng.Next(1, Math.Max(2, opt.MaxServicesPerAppointment + 1)));
                        var picked = serviceKeys.OrderBy(_ => rng.Next()).Take(takeSvc).ToList();

                        decimal systemTotal = 0m;

                        foreach (var sk in picked)
                        {
                            var svc = serviceByKey[sk];
                            var count = rng.Next(1, 5);
                            var unit = svc.Amount;
                            var total = unit * count;

                            appoServices.Add(new AppoService
                            {
                                AppointmentKey = appt.Key,
                                ServiceKey = sk,
                                Count = count,
                                UnitPrice = unit,
                                TotalPrice = total
                            });

                            systemTotal += total;
                        }

                        if (systemTotal <= 0m)
                            continue;

                        if (rng.NextDouble() > Math.Clamp(opt.CreateSalesRatio, 0, 1))
                            continue;

                        appt.IsAddedSell = true;

                        var firstPayment = Math.Round(systemTotal * (decimal)(0.2 + rng.NextDouble() * 0.4), 2);
                        if (firstPayment < 1m) firstPayment = 1m;
                        if (firstPayment > systemTotal) firstPayment = systemTotal;

                        var remain = systemTotal - firstPayment;
                        var installmentCount = remain <= 0m
                            ? 1
                            : rng.Next(2, Math.Max(3, opt.MaxInstallmentsPerSale + 1));

                        var isFullyPaidScenario = rng.NextDouble() < fullyPaidSaleRatio;

                        var sale = new Sale
                        {
                            CustomerKey = c.Key,
                            AppointmentKey = appt.Key,
                            FirstPayment = firstPayment,
                            TotalAmount = systemTotal,
                            SystemTotalAmount = systemTotal,
                            InstallmentCount = installmentCount,
                            IsFullyPaid = false 
                        };
                        sales.Add(sale);

                        var saleInstallments = new List<Installment>(installmentCount);

                        {
                            var paid = isFullyPaidScenario ? true : (rng.Next(0, 10) > 2); // full paid senaryoda kesin paid
                            var paymentDate = paid ? now.AddMinutes(-rng.Next(10, 6000)) : (DateTime?)null;

                            saleInstallments.Add(new Installment
                            {
                                SaleKey = sale.Key,
                                InstallmentNo = 1,
                                Amount = firstPayment,
                                PayableDate = now,
                                IsPaid = paid,
                                PaymentDate = paymentDate
                            });
                        }

                        if (remain > 0m && installmentCount > 1)
                        {
                            var per = Math.Round(remain / (installmentCount - 1), 2);
                            var last = remain - (per * (installmentCount - 2));

                            for (var n = 2; n <= installmentCount; n++)
                            {
                                var amount = n == installmentCount ? last : per;
                                var due = now.Date.AddDays(30 * (n - 1));

                                var paid = isFullyPaidScenario
                                    ? true
                                    : rng.NextDouble() < (0.15 + (0.10 * (installmentCount - n))); 

                                DateTime? paymentDate = null;
                                if (paid)
                                    paymentDate = due.AddDays(rng.Next(-3, 5)).AddHours(rng.Next(9, 20));

                                saleInstallments.Add(new Installment
                                {
                                    SaleKey = sale.Key,
                                    InstallmentNo = n,
                                    Amount = amount,
                                    PayableDate = due,
                                    IsPaid = paid,
                                    PaymentDate = paymentDate
                                });
                            }
                        }

                        sale.IsFullyPaid = saleInstallments.All(x => x.IsPaid);

                        installments.AddRange(saleInstallments);
                    }
                }

                await _db.Appointments.AddRangeAsync(appointments, ct);
                await _db.AppoServices.AddRangeAsync(appoServices, ct);
                await _db.Sales.AddRangeAsync(sales, ct);
                await _db.Installments.AddRangeAsync(installments, ct);

                await _db.SaveChangesAsync(ct);
                await tx.CommitAsync(ct);
            }
            catch
            {
                await tx.RollbackAsync(ct);
                throw;
            }
        }

        private static List<Customer> BuildCustomers(int count, Random rng)
        {
            count = Math.Max(0, count);

            var list = new List<Customer>(count);
            for (var i = 0; i < count; i++)
            {
                var isCompany = rng.Next(0, 10) > 7;
                list.Add(new Customer
                {
                    Name = $"TestName{i + 1}",
                    Surname = $"TestSurname{i + 1}",
                    Phone = BuildPhone(i),
                    Email = rng.Next(0, 10) > 4 ? $"test{i + 1}@example.com" : null,
                    IsCompany = isCompany,
                    CompanyName = isCompany ? $"Test Company {i + 1}" : null
                });
            }
            return list;
        }

        private static List<Service> BuildServices(int count, Random rng)
        {
            count = Math.Max(0, count);

            var list = new List<Service>(count);
            for (var i = 0; i < count; i++)
            {
                list.Add(new Service
                {
                    Name = $"Service {i + 1}",
                    Amount = Math.Round((decimal)(50 + rng.NextDouble() * 450), 2),
                    Note = rng.Next(0, 10) > 7 ? "Seed note" : null,
                    IsActive = rng.Next(0, 10) > 1
                });
            }
            return list;
        }

        private static string BuildPhone(int i)
        {
            var n = (i + 1).ToString().PadLeft(8, '0');
            return $"5{n}";
        }
    }
}
