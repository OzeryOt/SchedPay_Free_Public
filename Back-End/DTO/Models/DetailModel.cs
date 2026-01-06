namespace DTO.Models
{
    public class DetailModel
    {
        public class Sale
        {
            public Guid Key { get; set; }
            public Guid CustomerKey { get; set; }
            public required string CustomerName { get; set; }
            public required string CustomerSurname { get; set; }

            public Guid AppointmentKey { get; set; }
            public required string AppointmentTitle { get; set; }

            public decimal FirstPayment { get; set; }
            public decimal TotalAmount { get; set; }
            public decimal SystemTotalAmount { get; set; }
            public int InstallmentCount { get; set; }
            public int PaidInstallmentCount { get; set; }
            public required List<Installment> Installments { get; set; }
        }
        public class SaleWithAppo
        {
            public Guid Key { get; set; }
            public decimal FirstPayment { get; set; }
            public decimal TotalAmount { get; set; }
            public decimal SystemTotalAmount { get; set; }
            public int InstallmentCount { get; set; }
            public int PaidInstallmentCount { get; set; }
            public required List<Installment> Installments { get; set; }
        }

        public class Installment
        {
            public Guid InstallmentKey { get; set; }
            public int InstallmentNo { get; set; }
            public decimal Amount { get; set; }

            public DateTime PayableDate { get; set; }
            public DateTime? PaymentDate { get; set; }

            public bool IsPaid { get; set; }
        }

        public class Appointment
        {
            public Guid Key { get; set; }
            public required string Title { get; set; }

            public Guid CustomerKey { get; set; }
            public required string CustomerName { get; set; }
            public required string CustomerSurname { get; set; }

            public DateTime AppointmentDate { get; set; }
            public string? Note { get; set; }
            public bool IsAddedSell { get; set; }

            public required List<AppoService> Services { get; set; }
        }

        public class AppoService
        {
            public Guid ServiceKey { get; set; }
            public required string ServiceName { get; set; }
            public int Count { get; set; }
            public decimal UnitPrice { get; set; }
            public decimal TotalPrice { get; set; }
        }

        public class Customer
        {
            public Guid Key { get; set; }
            public required string Name { get; set; }
            public required string Surname { get; set; }
            public required string Phone { get; set; }
            public string? Email { get; set; }
            public string? Address { get; set; }
            public int TotalAppointment { get; set; }
            public int TotalService { get; set; }
            public DateTime CreatedDate { get; set; }
            public List<ListModel.AppoWithCustomer>? Appointments { get; set; }
        }

        public class Service
        {
            public Guid Key { get; set; }
            public required string Name { get; set; }
            public decimal Amount { get; set; }
            public string? Note { get; set; }
            public int TotalCount { get; set; }
            public int ConfirmTotalCount { get; set; }
            public bool IsActive { get; set; }
            public List<ListModel.Appointment>? Appointment { get; set; }
        }

        public class User
        {
            public Guid Key { get; set; }
            public required string Name { get; set; }
            public required string Surname { get; set; }
            public required string Username { get; set; }
            public required string Email { get; set; }
        }
    }
}
