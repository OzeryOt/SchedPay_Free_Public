using System.Text.Json.Serialization;
using static DTO.Models.EnumModel;

namespace DTO.Models
{
    public class ListModel
    {
        public class Appointment
        {
            public Guid Key { get; set; }
            public required string Title { get; set; }
            public DateTime AppointmentDate { get; set; }
            public bool IsAddedSell { get; set; }
            public int ServiceCount { get; set; }
            public int TotalServiceCount { get; set; }
            public Guid CustomerKey { get; set; }
            public required string CustomerName { get; set; }
            public required string CustomerSurname { get; set; }
        }

        public class AppoWithCustomer
        {
            public Guid Key { get; set; }
            public required string Title { get; set; }
            public DateTime AppointmentDate { get; set; }
            public bool IsAddedSale { get; set; }
            public int ServiceCount { get; set; }
            public int TotalServiceCount { get; set; }
        }

        public class Sale
        {
            public Guid Key { get; set; }
            public required string CustomerName { get; set; }
            public required string CustomerSurname { get; set; }
            public decimal TotalAmount { get; set; }
            public decimal PaidAmount { get; set; }
            public decimal SystemTotalAmount { get; set; }
            public Guid AppointmentKey { get; set; }
        }

        public class Service
        {
            public Guid Key { get; set; }
            public required string Name { get; set; }
            public decimal Price { get; set; }
            public int TotalCount { get; set; }
            public int ConfirmTotalCount { get; set; }
            public bool IsActive { get; set; }
        }

        public class Customer
        {
            public Guid Key { get; set; }
            public required string Name { get; set; }
            public required string Surname { get; set; }
            public required string Phone { get; set; }
            public int AppointmentCount { get; set; }
            public decimal TotalSpentAmount { get; set; }
        }

        [JsonPolymorphic(TypeDiscriminatorPropertyName = "cardType")]
        [JsonDerivedType(typeof(DashboardCountCard), "count")]
        [JsonDerivedType(typeof(DashboardMoneyCard), "money")]
        [JsonDerivedType(typeof(DashboardTextCard), "text")]
        public abstract record DashboardCardDto
        {
            public required DashboardMetricCode Code { get; init; }
            public required string Title { get; init; }
        }

        public sealed record DashboardCountCard : DashboardCardDto
        {
            public required int Value { get; init; }
        }

        public sealed record DashboardMoneyCard : DashboardCardDto
        {
            public required decimal Value { get; init; }
            public string Currency { get; init; } = "TRY";
        }

        public sealed record DashboardTextCard : DashboardCardDto
        {
            public required string Value { get; init; }
        }

        public class Installment
        {
            public Guid Key { get; set; }
            public Guid SaleKey { get; set; }
            public int InstallmentNo { get; set; }
            public decimal Amount { get; set; }
            public DateTime PayableDate { get; set; }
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
