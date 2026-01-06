using BL.Manager;
using DAL.Abstract;
using DAL.EntityFramework;
using Microsoft.Extensions.DependencyInjection;

namespace BL.Configuration
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddBusinessLayer(this IServiceCollection services)
        {
            services.AddScoped<UserManager>();
            services.AddScoped<AppointmentManager>();
            services.AddScoped<AppoServiceManager>();
            services.AddScoped<CustomerManager>();
            services.AddScoped<DashboardManager>();
            services.AddScoped<InstallmentManager>();
            services.AddScoped<SaleManager>();
            services.AddScoped<ServiceManager>();
            return services;
        }

        public static IServiceCollection AddDataAccessLayer(this IServiceCollection services)
        {
            services.AddScoped<IUserDal, EFUserDal>();
            services.AddScoped<IAppointmentDal, EFAppointmentDal>();
            services.AddScoped<IAppoServiceDal, EFAppoServiceDal>();
            services.AddScoped<ICustomerDal, EFCustomerDal>();
            services.AddScoped<IDashboardDal, EFDashboardDal>();
            services.AddScoped<IInstallmentDal, EFInstallmentDal>();
            services.AddScoped<ISaleDal, EFSaleDal>();
            services.AddScoped<IServiceDal, EFServiceDal>();
            return services;
        }
    }
}
