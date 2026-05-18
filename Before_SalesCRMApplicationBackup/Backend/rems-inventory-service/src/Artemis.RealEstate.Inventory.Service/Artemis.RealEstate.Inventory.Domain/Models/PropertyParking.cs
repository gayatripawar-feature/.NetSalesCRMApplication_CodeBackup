using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("PropertyParking",Schema ="Inventory")]
public partial class PropertyParking
{
    [Key]
    public int Id { get; set; }

    public int PropertyId { get; set; }
    public string? ParkingType { get; set; }
    public string ParkingSlot { get; set; }
    public string Dimensions { get; set; }
    public string Status { get; set; }
    public string Description { get; set; }
    public DateTime LastUpdatedDate { get; set; }

    public bool? IsActive { get; set; }

    [ForeignKey(nameof(PropertyId))]
    public virtual Property Property { get; set; } = null!;
    public virtual UnitReserved? UnitReserved { get; set; }
}
