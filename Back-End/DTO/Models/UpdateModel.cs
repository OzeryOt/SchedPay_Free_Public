namespace DTO.Models
{
    public class UpdateModel
    {
        public class ServiceAmount
        {
            public Guid Key { get; set; }
            public decimal Amount { get; set; }
        }

        public class Customer
        {
            public Guid Key { get; set; }
            public required string Name { get; set; }
            public required string Surname { get; set; }
            public required string Phone { get; set; }
            public string? Email { get; set; }
            public bool IsCompany { get; set; }
            public string? CompanyName { get; set; }
        }

        public class Service
        {
            public Guid Key { get; set; }
            public required string Name { get; set; }
            public string? Note { get; set; }
        }
    }
}
