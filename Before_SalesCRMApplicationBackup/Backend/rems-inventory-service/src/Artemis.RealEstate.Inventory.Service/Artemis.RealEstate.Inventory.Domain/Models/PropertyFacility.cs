using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("PropertyFacility", Schema = "Inventory")]
public partial class PropertyFacility
{
    [Key]
    public int Id { get; set; }

    public int PropertyId { get; set; }

    public int FacilityId { get; set; }

    public DateTime LastUpdatedDate { get; set; }

    public bool? IsActive { get; set; }

    [ForeignKey(nameof(FacilityId))]
    public virtual Facility Facility { get; set; } = null!;

    [ForeignKey(nameof(PropertyId))]
    public virtual Property Property { get; set; } = null!;
}
