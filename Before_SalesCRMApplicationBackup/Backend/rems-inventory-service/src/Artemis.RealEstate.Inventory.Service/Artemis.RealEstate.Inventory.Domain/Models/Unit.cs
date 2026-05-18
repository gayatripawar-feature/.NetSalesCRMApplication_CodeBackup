using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("Unit", Schema = "Inventory")]
public partial class Unit
{
    [Key]
    public int Id { get; set; }

    public int PropertyId { get; set; }

    public int? PropertySectionId { get; set; }

    public string UnitNumber { get; set; } = null!;

    public int? FloorNumber { get; set; }

    public string UnitConfiguration { get; set; } = null!;
    public string UnitType { get; set; } = null!;

    public int? Bedrooms { get; set; }

    public int? Bathrooms { get; set; }

    public decimal? CarpetArea { get; set; }

    public decimal? BuiltUpArea { get; set; }

    public decimal? SuperBuiltUpArea { get; set; }

    public string? Dimensions { get; set; }

    public string Status { get; set; } = null!;

    public decimal? Price { get; set; }
    public string Ownership { get; set; } = null!;
    public DateOnly? PossessionDate { get; set; }

    public DateTime CreatedDate { get; set; }

    public DateTime LastUpdatedDate { get; set; }

    public bool? IsActive { get; set; }

    [ForeignKey(nameof(PropertyId))]
    public virtual Property Property { get; set; } = null!;

    [ForeignKey(nameof(PropertySectionId))]
    public virtual PropertySection? PropertySection { get; set; }

    public virtual ICollection<UnitFacility> UnitFacility { get; set; } = new List<UnitFacility>();

    public virtual ICollection<UnitParking> UnitParking { get; set; } = new List<UnitParking>();

    public virtual UnitReserved UnitReserved { get; set; }
}
