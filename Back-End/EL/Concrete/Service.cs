using EL.Concrete.Base;

namespace EL.Concrete
{
    public class Service : BaseEntity
    {
        public required string Name { get; set; }
        public decimal Amount { get; set; }
        public string? Note { get; set; }
        public bool IsActive { get; set; }

        public List<AppoService> AppointmentServices { get; set; } = new();
    }
}
