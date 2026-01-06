using EL.Concrete.Base;

namespace EL.Concrete
{
    public class Installment : BaseEntity
    {
        public Guid SaleKey { get; set; }
        public Sale Sale { get; set; } = null!;

        public int InstallmentNo { get; set; }
        public decimal Amount { get; set; }

        public DateTime PayableDate { get; set; }
        public DateTime? PaymentDate { get; set; }

        public bool IsPaid { get; set; }
    }
}
