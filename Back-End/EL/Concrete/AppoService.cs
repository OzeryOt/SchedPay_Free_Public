using EL.Concrete.Base;
using System.ComponentModel.DataAnnotations;

namespace EL.Concrete
{
    public class AppoService : BaseEntity
    {
        public Guid AppointmentKey { get; set; }
        public Appointment Appointment { get; set; } = null!;

        public Guid ServiceKey { get; set; }
        public Service Service { get; set; } = null!;

        [Range(1, int.MaxValue)]
        public int Count { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
    }
}
