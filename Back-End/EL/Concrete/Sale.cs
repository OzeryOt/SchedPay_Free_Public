using EL.Concrete.Base;

namespace EL.Concrete
{
    public class Sale : BaseEntity
    {
        public Guid CustomerKey { get; set; }
        public Customer Customer { get; set; } = null!;

        public Guid AppointmentKey { get; set; }
        public Appointment Appointment { get; set; } = null!;

        public decimal FirstPayment { get; set; }
        public decimal TotalAmount { get; set; }
        public decimal SystemTotalAmount { get; set; }
        public int InstallmentCount { get; set; }
        public bool IsFullyPaid { get; set; } 

        public List<Installment> Installments { get; set; } = new();
    }
}
