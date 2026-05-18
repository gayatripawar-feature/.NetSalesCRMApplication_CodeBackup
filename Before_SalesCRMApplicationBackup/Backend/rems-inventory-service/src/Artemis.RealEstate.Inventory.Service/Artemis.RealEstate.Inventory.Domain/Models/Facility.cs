using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("Facility",Schema ="Inventory")]
public partial class Facility
{
    [Key]
    public int Id { get; set; }

    public string FacilityName { get; set; } = null!;

    public string? Description { get; set; }

    public decimal? Area { get; set; }

    public string? Facing { get; set; }

    public DateTime LastUpdatedDate { get; set; }

    public bool? IsActive { get; set; }

    public virtual ICollection<PropertyFacility> PropertyFacility { get; set; } = new List<PropertyFacility>();

    public virtual ICollection<UnitFacility> UnitFacility { get; set; } = new List<UnitFacility>();
}
