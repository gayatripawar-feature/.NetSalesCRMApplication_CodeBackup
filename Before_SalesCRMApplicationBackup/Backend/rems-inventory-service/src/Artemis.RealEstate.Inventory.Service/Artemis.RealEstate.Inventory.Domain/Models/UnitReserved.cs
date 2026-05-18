using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.Models
{
    [Table("UnitReserved", Schema = "Inventory")]
    public class UnitReserved
    {
        [Key]
        public int Id { get; set; }

        public int BookingId { get; set; }

        public int UnitId { get; set; }

        public int? ParkingId { get; set; }

        public DateTime LastUpdatedDate { get; set; }

        [Required]
        [MaxLength(50)]
        public string LastUpdatedBy { get; set; } = null!;

        [ForeignKey(nameof(UnitId))]
        public virtual Unit Unit { get; set; } = null!;

        [ForeignKey(nameof(ParkingId))]
        public virtual PropertyParking? PropertyParking { get; set; }
    }
}
