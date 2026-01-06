using EL.Concrete.Base;

namespace EL.Concrete
{
    public class Appointment : BaseEntity
    {
        public required string Title { get; set; }

        public Guid CustomerKey { get; set; }
        public Customer Customer { get; set; } = null!;

        public DateTime AppointmentDate { get; set; }
        public string? Note { get; set; }
        public bool IsAddedSell { get; set; } = false;

        public List<AppoService> AppoServices { get; set; } = new();
        public List<Sale> Sales { get; set; } = new();
    }
}
