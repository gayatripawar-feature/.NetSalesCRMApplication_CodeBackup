using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("PropertySection", Schema = "Inventory")]
public partial class PropertySection
{
    [Key]
    public int Id { get; set; }

    public int PropertyId { get; set; }

    public string SectionName { get; set; } = null!;

    public int? Floors { get; set; }

    public string? Status { get; set; }

    public DateTime LastUpdatedDate { get; set; }

    public bool? IsActive { get; set; }

    [ForeignKey(nameof(PropertyId))]
    public virtual Property Property { get; set; } = null!;

    public virtual ICollection<Unit> Unit { get; set; } = new List<Unit>();
}
