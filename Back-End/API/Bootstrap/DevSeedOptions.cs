namespace API.Bootstrap
{
    public sealed class DevSeedOptions
    {
        public bool Enabled { get; set; } = true;
        public bool OnlyIfDatabaseEmpty { get; set; } = true;

        public int Customers { get; set; } = 50;
        public int Services { get; set; } = 25;
        public int AppointmentsPerCustomer { get; set; } = 3;
        public int MaxServicesPerAppointment { get; set; } = 4;

        public double CreateSalesRatio { get; set; } = 0.6;
        public int MaxInstallmentsPerSale { get; set; } = 6;
    }
}
