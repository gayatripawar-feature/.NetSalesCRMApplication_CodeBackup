using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("UnitFacility",Schema ="Inventory")]
public partial class UnitFacility
{
    [Key]
    public int Id { get; set; }

    public int UnitId { get; set; }

    public int FacilityId { get; set; }

    public DateTime LastUpdatedDate { get; set; }

    public bool? IsActive { get; set; }

    [ForeignKey(nameof(FacilityId))]
    public virtual Facility Facility { get; set; } = null!;

    [ForeignKey(nameof(UnitId))]
    public virtual Unit Unit { get; set; } = null!;
}
