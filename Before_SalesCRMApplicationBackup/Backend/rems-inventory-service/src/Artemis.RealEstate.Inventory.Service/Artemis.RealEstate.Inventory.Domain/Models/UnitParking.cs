using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("UnitParking", Schema = "Inventory")]
public partial class UnitParking
{
    [Key]
    public int Id { get; set; }

    public int UnitId { get; set; }

    public string? ParkingNumber { get; set; }

    public string? ParkingType { get; set; }

    public decimal? Area { get; set; }

    public bool? IsReserved { get; set; }

    public DateTime LastUpdatedDate { get; set; }

    public bool? IsActive { get; set; }

    [ForeignKey(nameof(UnitId))]
    public virtual Unit Unit { get; set; } = null!;
}
