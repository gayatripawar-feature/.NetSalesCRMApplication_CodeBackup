using System;
using System.Collections.Generic;
using Artemis.RealEstate.Inventory.Domain.Models;
using Microsoft.EntityFrameworkCore;

namespace Artemis.RealEstate.Inventory.Infrastructure.Persistence.Context;

public partial class InventoryDbContext : DbContext
{
    public InventoryDbContext()
    {
    }

    public InventoryDbContext(DbContextOptions<InventoryDbContext> options)
        : base(options)
    {
    }

    

    public virtual DbSet<Facility> Facility { get; set; }

    public virtual DbSet<Property> Property { get; set; }

    public virtual DbSet<PropertyFacility> PropertyFacility { get; set; }

    public virtual DbSet<PropertyParking> PropertyParking { get; set; }

    public virtual DbSet<PropertySection> PropertySection { get; set; }

    public virtual DbSet<Unit> Unit { get; set; }

    public virtual DbSet<UnitFacility> UnitFacility { get; set; }

    public virtual DbSet<UnitParking> UnitParking { get; set; }

    public virtual DbSet<APFBanks> APFBanks { get; set; }

    public virtual DbSet<APFBankers> APFBankers { get; set; }

    public virtual DbSet<APFBankDocuments> APFBankDocuments { get; set; }

    public virtual DbSet<UnitReserved> UnitReserved { get; set; }
}
