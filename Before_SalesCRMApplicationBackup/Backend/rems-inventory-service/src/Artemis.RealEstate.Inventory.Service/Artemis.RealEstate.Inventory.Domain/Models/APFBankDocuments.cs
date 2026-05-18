using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Inventory.Domain.Models;

[Table("APFBankDocuments", Schema ="Inventory")]
public partial class APFBankDocuments
{
    [Key]
    public int Id { get; set; }

    public int BankId { get; set; }

    [ForeignKey(nameof(BankId))]
    public virtual APFBanks APFBanks { get; set; } = null!;

    public int? PropertyId { get; set; }

    [ForeignKey(nameof(PropertyId))]
    public virtual Property Property { get; set; } = null!;

    public string DocumentUrl { get; set; }

    public bool? IsActive { get; set; }

    public DateTime LastUpdatedDate { get; set; }

}
