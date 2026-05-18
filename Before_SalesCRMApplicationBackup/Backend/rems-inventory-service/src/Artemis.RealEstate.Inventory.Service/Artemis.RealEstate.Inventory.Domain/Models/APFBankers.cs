using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("APFBankers", Schema ="Inventory")]
public partial class APFBankers
{
    [Key]
    public int Id { get; set; }

    public string BankerName { get; set; }

    public string? MobileNo { get; set; }

    public int BankId { get; set; }

    [ForeignKey(nameof(BankId))]
    public virtual APFBanks APFBanks { get; set; } = null!;

    public bool IsActive { get; set; }

    public DateTime LastUpdatedDate { get; set; }

}
