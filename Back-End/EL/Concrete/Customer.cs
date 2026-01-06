using EL.Concrete.Base;

namespace EL.Concrete
{
    public class Customer : BaseEntity
    {
        public required string Name { get; set; }
        public required string Surname { get; set; }
        public required string Phone { get; set; }
        public string? Email { get; set; }
        public bool IsCompany { get; set; }
        public string? CompanyName { get; set; }

        public List<Appointment> Appointments { get; set; } = new();
        public List<Sale> Sales { get; set; } = new();
    }
}
