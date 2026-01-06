namespace DTO.Models
{
    public class AddModel
    {
        public class User
        {
            public required string Name { get; set; }
            public required string Surname { get; set; }
            public required string Username { get; set; }
            public required string Email { get; set; }
            public required string Password { get; set; }
        }

        public class Service
        {
            public required string Name { get; set; }
            public decimal Amount { get; set; }
            public string? Note { get; set; }
            public bool IsActive { get; set; }
        }

        public class Customer
        {
            public required string Name { get; set; }
            public required string Surname { get; set; }
            public required string Phone { get; set; }
            public string? Email { get; set; }
            public bool IsCompany { get; set; }
            public string? CompanyName { get; set; }
        }

        public class Sale
        {
            public Guid AppointmentKey { get; set; }
            public decimal FirstPayment { get; set; }
            public decimal TotalAmount { get; set; }
            public List<InstallmentDetail>? InstallmentDetails { get; set; }
        }

        public class InstallmentDetail
        {
            public decimal Amount { get; set; }
            public DateTime DueDate { get; set; }
        }

        public class Appointment
        {
            public required string Title { get; set; }
            public Guid CustomerKey { get; set; }
            public DateTime AppointmentDate { get; set; }
            public string? Note { get; set; }
            public required List<AppoService> Services { get; set; }
        }

        public class AppoService
        {
            public Guid ServiceKey { get; set; }
            public int Count { get; set; }
        }
    }
}
