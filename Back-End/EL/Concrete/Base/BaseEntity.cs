using System;
using System.ComponentModel.DataAnnotations;

namespace EL.Concrete.Base
{
    public abstract class BaseEntity
    {
        [Key]
        public Guid Key { get; set; } = Guid.NewGuid();

        public DateTime CreatedAt { get; set; }
    }
}
