using EL.Concrete;
using EL.Concrete.Base;
using EL.Helpers;
using Microsoft.EntityFrameworkCore;

namespace DAL.Context
{
    public class MainContext : DbContext
    {
        private readonly IAppTimeProvider _time;

        public MainContext(DbContextOptions<MainContext> options, IAppTimeProvider time) : base(options)
        {
            _time = time;
        }

        public DbSet<Appointment> Appointments => Set<Appointment>();
        public DbSet<AppoService> AppoServices => Set<AppoService>();
        public DbSet<Customer> Customers => Set<Customer>();
        public DbSet<Installment> Installments => Set<Installment>();
        public DbSet<Sale> Sales => Set<Sale>();
        public DbSet<Service> Services => Set<Service>();
        public DbSet<User> Users => Set<User>();

        public override int SaveChanges()
        {
            ApplyAudit();
            return base.SaveChanges();
        }

        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            ApplyAudit();
            return base.SaveChangesAsync(cancellationToken);
        }

        private void ApplyAudit()
        {
            var utcNow = _time.UtcNow();

            foreach (var entry in ChangeTracker.Entries<BaseEntity>())
            {
                if (entry.State == EntityState.Added)
                {
                    if (entry.Entity.CreatedAt == default)
                        entry.Entity.CreatedAt = utcNow;
                }
            }
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<AppoService>()
                .HasIndex(x => new { x.AppointmentKey, x.ServiceKey })
                .IsUnique();

            modelBuilder.Entity<Appointment>()
                .HasIndex(x => x.CustomerKey);

            modelBuilder.Entity<Appointment>()
                .HasIndex(x => x.AppointmentDate);

            modelBuilder.Entity<Appointment>()
                .HasIndex(x => x.IsAddedSell);

            modelBuilder.Entity<Appointment>()
                .HasIndex(x => new { x.CustomerKey, x.AppointmentDate });

            modelBuilder.Entity<Sale>()
                .HasIndex(x => x.CustomerKey);

            modelBuilder.Entity<Sale>()
                .HasIndex(x => x.AppointmentKey)
                .IsUnique();

            modelBuilder.Entity<Installment>()
                .HasIndex(x => x.SaleKey);

            modelBuilder.Entity<Installment>()
                .HasIndex(x => new { x.SaleKey, x.InstallmentNo })
                .IsUnique();

            modelBuilder.Entity<Installment>()
                .HasIndex(x => new { x.IsPaid, x.PayableDate });

            modelBuilder.Entity<Installment>()
                .HasIndex(x => new { x.IsPaid, x.PaymentDate });

            modelBuilder.Entity<Installment>()
                .HasIndex(x => new { x.SaleKey, x.IsPaid, x.InstallmentNo });

            modelBuilder.Entity<Service>()
                .HasIndex(x => x.IsActive);

            modelBuilder.Entity<Service>()
                .HasIndex(x => x.Name)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(x => x.Email)
                .IsUnique();

            modelBuilder.Entity<Customer>()
                .HasIndex(x => x.Phone)
                .IsUnique();

            modelBuilder.Entity<AppoService>()
                .HasIndex(x => x.CreatedAt);

            modelBuilder.Entity<AppoService>()
                .HasIndex(x => new { x.CreatedAt, x.ServiceKey });

            base.OnModelCreating(modelBuilder);
        }
    }
}
