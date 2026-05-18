using Artemis.RealEstate.Inventory.Domain.DTO;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("APFBanks", Schema ="Inventory")]
public partial class APFBanks
{
    [Key]
    public int Id { get; set; }

    public string Name { get; set; }

    public string? Branch { get; set; }

    public string? IFSCCode { get; set; }

    public string? Address { get; set; }

    public bool? IsActive { get; set; }

    public DateTime LastUpdatedDate { get; set; }
    public IEnumerable<APFBankers> Bankers { get; set; }
}
