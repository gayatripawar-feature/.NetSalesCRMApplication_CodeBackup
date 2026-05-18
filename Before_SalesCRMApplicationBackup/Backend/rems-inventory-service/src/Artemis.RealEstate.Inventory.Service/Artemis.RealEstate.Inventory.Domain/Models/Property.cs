using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("Property", Schema = "Inventory")]
public partial class Property
{
    [Key]
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public string Type { get; set; } = null!;

    public string? Location { get; set; }

    public decimal? TotalArea { get; set; }

    public string? Status { get; set; }

    public DateTime LastUpdatedDate { get; set; }

    public decimal LoadingFactor { get; set; }

    public bool? IsActive { get; set; }

    public virtual ICollection<PropertyFacility> PropertyFacility { get; set; } = new List<PropertyFacility>();

    public virtual ICollection<PropertyParking> PropertyParking { get; set; } = new List<PropertyParking>();

    public virtual ICollection<PropertySection> PropertySection { get; set; } = new List<PropertySection>();

    public virtual ICollection<Unit> Unit { get; set; } = new List<Unit>();
}
