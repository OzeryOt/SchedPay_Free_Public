using DAL.Context;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace DAL.Configuration
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddMainDb(
            this IServiceCollection services,
            IConfiguration config,
            IHostEnvironment env)
        {
            var cs = config.GetConnectionString("Main");

            if (string.IsNullOrWhiteSpace(cs))
                cs = "Filename=/data/SchedPay.db;Cache=Shared;";

            services.AddDbContext<MainContext>(opt =>
            {
                opt.UseSqlite(cs, x => x.MigrationsAssembly(typeof(MainContext).Assembly.FullName));
                opt.EnableSensitiveDataLogging(false);
                opt.EnableDetailedErrors(false);
            });

            return services;
        }
    }
}
