using Artemis.RealEstate.Inventory.Domain.DTO;
using Artemis.RealEstate.Inventory.Infrastructure.Persistence.Context;
using Artemis.RealEstate.Inventory.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Property = Artemis.RealEstate.Inventory.Domain.Models.Property;
using Artemis.RealEstate.Inventory.Domain.Repositories;
using Microsoft.Extensions.Logging;
using Artemis.RealEstate.Inventory.Domain.Exceptions;
using Microsoft.Data.SqlClient;
using Artemis.RealEstate.Inventory.Domain.Utilities;
namespace Artemis.RealEstate.Inventory.Infrastructure.Repositories
{
    public class InventoryRepository : IInventoryRepository
    {
        private readonly InventoryDbContext _context;
        private readonly ILogger<InventoryRepository> _logger;
        private readonly IMapExceptionHandler _mapExceptionHandler;
        public InventoryRepository(InventoryDbContext context, ILogger<InventoryRepository> logger, IMapExceptionHandler mapExceptionHandler)
        {
            _logger = logger;
            _context = context;
            _mapExceptionHandler = mapExceptionHandler;
        }

        public async Task<long> AddAsync(CreatePropertyDTO propertyRequest)
        {
            var entity = new Property
            {
                Name = propertyRequest.Name,
                Type = propertyRequest.Type,
                Location = propertyRequest.Location,
                TotalArea = propertyRequest.TotalArea,
                Status = propertyRequest.Status,
                LastUpdatedDate = DateTime.UtcNow,
                IsActive = propertyRequest.IsActive
            };

            _context.Property.Add(entity);
            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<long> UpdateAsync(UpdatePropertyDTO propertyRequest)
        {
            var entity = await _context.Property
                .FirstOrDefaultAsync(x => x.Id == propertyRequest.Id);

            if (entity == null)
                throw new Exception("Property not found");

            entity.Name = propertyRequest.Name;
            entity.Type = propertyRequest.Type;
            entity.Location = propertyRequest.Location;
            entity.TotalArea = propertyRequest.TotalArea;
            entity.Status = propertyRequest.Status;
            entity.IsActive = propertyRequest.IsActive;

            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<bool> SoftDeleteAsync(long propertyId, CancellationToken ct = default)
        {
            var entity = await _context.Property.FirstOrDefaultAsync(x => x.Id == propertyId);

            if (entity == null)
                return false;

            entity.IsActive = false;

            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<IEnumerable<PropertyDTO>> GetPropertiesAsync(int page = 1, int pagesize = 10)
        {
            try
            {
                var properties = await _context.Property.AsNoTracking()
                .OrderBy(x => x.Id)
                .Skip((page - 1) * pagesize)
                .Take(pagesize)
                .Select(x => new PropertyDTO
                {
                    Id = x.Id,
                    Name = x.Name,
                    Type = x.Type,
                    Location = x.Location,
                    TotalArea = x.TotalArea,
                    Status = x.Status,
                    TotalParkingSlots = x.PropertyParking.Count(),
                    TotalReservedSlots = x.PropertyParking.Where(x => x.ParkingType != null && x.ParkingType.ToLower() == "exclusive" && x.Status.ToLower() == "unavailable").Count(),
                    LoadingFactor = x.LoadingFactor,
                    LastUpdatedDate = x.LastUpdatedDate,
                    IsActive = x.IsActive,

                    PropertyFacilities = x.PropertyFacility.Select(x => new FacilityDTO()
                    {
                        Id = x.Facility.Id,
                        FacilityName = x.Facility.FacilityName,
                        Description = x.Facility.Description,
                        Area = x.Facility.Area,
                        Facing = x.Facility.Facing,
                        LastUpdatedDate = x.Facility.LastUpdatedDate,
                        IsActive = x.Facility.IsActive
                    }).ToList(),

                    PropertyParkings = x.PropertyParking.Where(x => x.ParkingType != null && x.ParkingType.ToLower() == "exclusive" && x.Status.ToLower() == "available").Select(x => new PropertyParkingDTO()
                    {
                        Id = x.Id,
                        PropertyId = x.PropertyId,
                        ParkingType = x.ParkingType,
                        ParkingSlot = x.ParkingSlot,
                        Dimensions = x.Dimensions,
                        Status = x.Status,
                        Description = x.Description,
                        IsActive = x.IsActive,
                        LastUpdatedDate = x.LastUpdatedDate

                    }).ToList()
                }).ToListAsync();

                return properties;
            }
            catch (Exception)
            {
                _logger.LogError("Database error occured for get properties request");
                throw;
            }

            
        }

        public async Task<long> AddSectionAsync(CreatePropertySectionDTO propertySectionRequest)
        {
            var entity = new PropertySection
            {
                PropertyId = propertySectionRequest.PropertyId,
                SectionName = propertySectionRequest.SectionName,
                Floors = propertySectionRequest.Floors,
                Status = propertySectionRequest.Status,
                LastUpdatedDate = DateTime.UtcNow,
                IsActive = propertySectionRequest.IsActive
            };

            _context.PropertySection.Add(entity);
            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<long> UpdateSectionAsync(UpdatePropertySectionDTO propertySectionRequest)
        {
            var entity = await _context.PropertySection
                .FirstOrDefaultAsync(x => x.Id == propertySectionRequest.Id);

            if (entity == null)
                throw new Exception("Property not found");

            entity.PropertyId = propertySectionRequest.PropertyId;
            entity.SectionName = propertySectionRequest.SectionName;
            entity.Floors = propertySectionRequest.Floors;
            entity.Status = propertySectionRequest.Status;
            entity.IsActive = propertySectionRequest.IsActive;

            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<bool> SoftDeleteSectionAsync(long propertySectionId, CancellationToken ct = default)
        {
            var entity = await _context.PropertySection.FirstOrDefaultAsync(x => x.Id == propertySectionId);

            if (entity == null)
                return false;

            entity.IsActive = false;
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<UnitDTO> GetPropertyUnitAsync(int propertyid, int sectionid, int unitid)
        {
            try
            {
                var unit = await _context.Unit
                                .AsNoTracking()
                                .Where(u => u.Id == unitid && u.PropertySectionId == sectionid && u.PropertyId == propertyid)
                                .Select(u => new UnitDTO()
                                {
                                    UnitId = u.Id,
                                    UnitNumber = u.UnitNumber,
                                    FloorNumber = u.FloorNumber,
                                    Bedrooms = u.Bedrooms,
                                    Bathrooms = u.Bathrooms,
                                    CarpetArea = u.CarpetArea,
                                    BuiltUpArea = u.BuiltUpArea,
                                    SuperBuiltUpArea = u.SuperBuiltUpArea,
                                    UnitConfiguration = u.UnitConfiguration,
                                    UnitType = u.UnitType,
                                    Dimensions = u.Dimensions,
                                    Status = u.Status,
                                    Price = u.Price,
                                    Ownership = u.Ownership,
                                    CreatedDate = u.CreatedDate,
                                    LastUpdatedDate = u.LastUpdatedDate,
                                    PossessionDate = u.PossessionDate,
                                    Facilities = u.UnitFacility

                                        .Select(uf => new FacilityDTO()
                                        {
                                            Id = uf.Facility.Id,
                                            FacilityName = uf.Facility.FacilityName,
                                            Description = uf.Facility.Description,
                                            Area = uf.Facility.Area,
                                            Facing = uf.Facility.Facing,
                                            LastUpdatedDate = uf.Facility.LastUpdatedDate,
                                            IsActive = uf.Facility.IsActive

                                        })
                                        .ToList(),

                                    UnitParking = u.UnitReserved != null && u.UnitReserved.ParkingId != null
                                    ? new UnitParkingDTO
                                    {
                                        ParkingId = u.UnitReserved.PropertyParking.Id,
                                        ParkingNumber = u.UnitReserved.PropertyParking.ParkingSlot,
                                        ParkingType = u.UnitReserved.PropertyParking.ParkingType,
                                        ParkingDimension = u.UnitReserved.PropertyParking.Dimensions,
                                        Area = u.UnitReserved.PropertyParking.Dimensions,
                                        LastUpdatedDate = u.UnitReserved.PropertyParking.LastUpdatedDate,
                                        IsActive = u.UnitReserved.PropertyParking.IsActive,
                                        Status = u.UnitReserved.PropertyParking.Status,
                                        Description = u.UnitReserved.PropertyParking.Description
                                    }
                                    : null
                                })
                                .FirstOrDefaultAsync();

                return unit;
            }
            catch (Exception)
            {
                _logger.LogError("Database error occured for Get Unit request with UnitId {unitId}", unitid);
                throw;
            }
            

        }

        public async Task<IEnumerable<PropertySectionDTO>> GetPropertySectionAsync(int propertyid, int page, int pagesize)
        {
            try
            {
                var propertySectionUnits = await _context.PropertySection.AsNoTracking()
                                                .OrderBy(x => x.Id).Where(x => x.PropertyId == propertyid)
                                                .Skip((page - 1) * pagesize).Take(pagesize)
                                                .Select(x => new PropertySectionDTO()
                                                {
                                                    SectionId = x.Id,
                                                    SectionName = x.SectionName,
                                                    Floors = x.Floors,
                                                    Status = x.Status,
                                                    LastUpdatedDate = x.LastUpdatedDate,
                                                    IsActive = x.IsActive,
                                                    Units = x.Unit.Where(x => x.Status == "Available").Select(x => new UnitDTO()
                                                    {
                                                        UnitId = x.Id,
                                                        UnitNumber = x.UnitNumber,
                                                        FloorNumber = x.FloorNumber,
                                                        Bedrooms = x.Bedrooms,
                                                        Bathrooms = x.Bathrooms,
                                                        CarpetArea = x.CarpetArea,
                                                        BuiltUpArea = x.BuiltUpArea,
                                                        SuperBuiltUpArea = x.SuperBuiltUpArea,
                                                        UnitConfiguration = x.UnitConfiguration,
                                                        UnitType = x.UnitType,
                                                        Dimensions = x.Dimensions,
                                                        Status = x.Status,
                                                        Price = x.Price,
                                                        Ownership = x.Ownership,
                                                        CreatedDate = x.CreatedDate,
                                                        LastUpdatedDate = x.LastUpdatedDate,
                                                        PossessionDate = x.PossessionDate

                                                    }).ToList()

                                                }).ToListAsync();
                return propertySectionUnits;
            }
            catch (Exception)
            {
                _logger.LogError("Database error occured for get property with {propertyId}", propertyid);
                throw;
            }
            
        }

        public async Task<long> AddUnitAsync(CreateUnitDTO unitRequest)
        {
            var entity = new Unit
            {
                PropertyId = unitRequest.PropertyId,
                PropertySectionId = unitRequest.PropertySectionId,
                UnitNumber = unitRequest.UnitNumber,
                FloorNumber = unitRequest.FloorNumber,
                UnitType = unitRequest.UnitType,
                Bedrooms = unitRequest.Bedrooms,
                Bathrooms = unitRequest.Bathrooms,
                CarpetArea = unitRequest.CarpetArea,
                BuiltUpArea = unitRequest.BuiltUpArea,
                SuperBuiltUpArea = unitRequest.SuperBuiltUpArea,
                Dimensions = unitRequest.Dimensions,
                Status = unitRequest.Status,
                Price = unitRequest.Price,
                PossessionDate = unitRequest.PossessionDate,
                CreatedDate = DateTime.UtcNow,
                LastUpdatedDate = DateTime.UtcNow,
                IsActive = unitRequest.IsActive
            };

            _context.Unit.Add(entity);
            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<long> UpdateUnitAsync(UpdateUnitDTO unitRequest)
        {
            var entity = await _context.Unit
                .FirstOrDefaultAsync(x => x.Id == unitRequest.Id);

            if (entity == null)
                throw new Exception("Property not found");

            entity.PropertyId = unitRequest.PropertyId;
            entity.PropertySectionId = unitRequest.PropertySectionId;
            entity.UnitNumber = unitRequest.UnitNumber;
            entity.FloorNumber = unitRequest.FloorNumber;
            entity.UnitType = unitRequest.UnitType;
            entity.Bedrooms = unitRequest.Bedrooms;
            entity.Bathrooms = unitRequest.Bathrooms;
            entity.CarpetArea = unitRequest.CarpetArea;
            entity.BuiltUpArea = unitRequest.BuiltUpArea;
            entity.SuperBuiltUpArea = unitRequest.SuperBuiltUpArea;
            entity.Dimensions = unitRequest.Dimensions;
            entity.Status = unitRequest.Status;
            entity.Price = unitRequest.Price;
            entity.PossessionDate = unitRequest.PossessionDate;
            entity.IsActive = unitRequest.IsActive;

            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<bool> SoftDeleteUnitAsync(long unitId, CancellationToken ct = default)
        {
            var entity = await _context.Unit.FirstOrDefaultAsync(x => x.Id == unitId);

            if (entity == null)
                return false;

            entity.IsActive = false;
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<long> AddFacilityAsync(CreateFacilityDTO facilityRequest)
        {
            var entity = new Facility
            {
                FacilityName = facilityRequest.FacilityName,
                Description = facilityRequest.Description,
                Area = facilityRequest.Area,
                Facing = facilityRequest.Facing,
                LastUpdatedDate = DateTime.UtcNow,
                IsActive = facilityRequest.IsActive
            };

            _context.Facility.Add(entity);
            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<long> UpdateFacilityAsync(UpdateFacilityDTO facilityRequest)
        {
            var entity = await _context.Facility
                .FirstOrDefaultAsync(x => x.Id == facilityRequest.Id);

            if (entity == null)
                throw new Exception("Property not found");

            entity.FacilityName = facilityRequest.FacilityName;
            entity.Description = facilityRequest.Description;
            entity.Area = facilityRequest.Area;
            entity.Facing = facilityRequest.Facing;
            entity.IsActive = facilityRequest.IsActive;

            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<bool> SoftDeleteFacilityAsync(long facilityId, CancellationToken ct = default)
        {
            var entity = await _context.Facility.FirstOrDefaultAsync(x => x.Id == facilityId);

            if (entity == null)
                return false;

            entity.IsActive = false;
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<long> AddPropertyFacilityAsync(CreatePropertyFacilityDTO propertyFacilityRequest)
        {
            var entity = new PropertyFacility
            {
                PropertyId = propertyFacilityRequest.PropertyId,
                FacilityId = propertyFacilityRequest.FacilityId,
                LastUpdatedDate = DateTime.UtcNow,
                IsActive = propertyFacilityRequest.IsActive
            };

            _context.PropertyFacility.Add(entity);
            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<long> UpdatePropertyFacilityAsync(UpdatePropertyFacilityDTO propertyFacilityRequest)
        {
            var entity = await _context.PropertyFacility
                .FirstOrDefaultAsync(x => x.Id == propertyFacilityRequest.Id);

            if (entity == null)
                throw new Exception("Property not found");

            entity.PropertyId = propertyFacilityRequest.PropertyId;
            entity.FacilityId = propertyFacilityRequest.FacilityId;
            entity.IsActive = propertyFacilityRequest.IsActive;

            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<bool> SoftDeletePropertyFacilityAsync(long propertyFacilityId, CancellationToken ct = default)
        {
            var entity = await _context.PropertyFacility.FirstOrDefaultAsync(x => x.Id == propertyFacilityId);

            if (entity == null)
                return false;

            entity.IsActive = false;
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<long> AddPropertyParkingAsync(CreatePropertyParkingDTO propertyParkingRequest)
        {
            var entity = new PropertyParking
            {
                PropertyId = propertyParkingRequest.PropertyId,
                ParkingType = propertyParkingRequest.ParkingType,
                ParkingSlot = propertyParkingRequest.ParkingSlot,
                Dimensions = propertyParkingRequest.Dimensions,
                Status = propertyParkingRequest.Status,
                Description = propertyParkingRequest.Description,
                LastUpdatedDate = DateTime.UtcNow,
                IsActive = propertyParkingRequest.IsActive
            };

            _context.PropertyParking.Add(entity);
            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<long> UpdatePropertyParkingAsync(UpdatePropertyParkingDTO propertyParkingRequest)
        {
            var entity = await _context.PropertyParking
                .FirstOrDefaultAsync(x => x.Id == propertyParkingRequest.Id);

            if (entity == null)
                throw new Exception("Property not found");

            entity.PropertyId = propertyParkingRequest.PropertyId;
            entity.ParkingType = propertyParkingRequest.ParkingType;
            entity.ParkingSlot = propertyParkingRequest.ParkingSlot;
            entity.Dimensions = propertyParkingRequest.Dimensions;
            entity.Status = propertyParkingRequest.Status;
            entity.Description = propertyParkingRequest.Description;
            entity.IsActive = propertyParkingRequest.IsActive;

            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<bool> SoftDeletePropertyParkingAsync(long propertyParkingId, CancellationToken ct = default)
        {
            var entity = await _context.PropertyParking.FirstOrDefaultAsync(x => x.Id == propertyParkingId);

            if (entity == null)
                return false;

            entity.IsActive = false;
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<long> AddUnitFacilityAsync(CreateUnitFacilityDTO unitFacilityRequest)
        {
            var entity = new UnitFacility
            {
                UnitId = unitFacilityRequest.UnitId,
                FacilityId = unitFacilityRequest.FacilityId,
                LastUpdatedDate = DateTime.UtcNow,
                IsActive = unitFacilityRequest.IsActive
            };

            _context.UnitFacility.Add(entity);
            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<long> UpdateUnitFacilityAsync(UpdateUnitFacilityDTO unitFacilityRequest)
        {
            var entity = await _context.UnitFacility
                .FirstOrDefaultAsync(x => x.Id == unitFacilityRequest.Id);

            if (entity == null)
                throw new Exception("Property not found");

            entity.UnitId = unitFacilityRequest.UnitId;
            entity.FacilityId = unitFacilityRequest.FacilityId;
            entity.IsActive = unitFacilityRequest.IsActive;

            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<bool> SoftDeleteUnitFacilityAsync(long unitFacilityId, CancellationToken ct = default)
        {
            var entity = await _context.UnitFacility.FirstOrDefaultAsync(x => x.Id == unitFacilityId);

            if (entity == null)
                return false;

            entity.IsActive = false;
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<long> AddUnitParkingAsync(CreateUnitParkingDTO unitParkingRequest)
        {
            var entity = new UnitParking
            {
                UnitId = unitParkingRequest.UnitId,
                ParkingNumber = unitParkingRequest.ParkingNumber,
                ParkingType = unitParkingRequest.ParkingType,
                Area = unitParkingRequest.Area,
                IsReserved = unitParkingRequest.IsReserved,
                LastUpdatedDate = DateTime.UtcNow,
                IsActive = unitParkingRequest.IsActive
            };

            _context.UnitParking.Add(entity);
            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<long> UpdateUnitParkingAsync(UpdateUnitParkingDTO unitParkingRequest)
        {
            var entity = await _context.UnitParking
                .FirstOrDefaultAsync(x => x.Id == unitParkingRequest.Id);

            if (entity == null)
                throw new Exception("Property not found");

            entity.UnitId = unitParkingRequest.UnitId;
            entity.ParkingNumber = unitParkingRequest.ParkingNumber;
            entity.ParkingType = unitParkingRequest.ParkingType;
            entity.Area = unitParkingRequest.Area;
            entity.IsReserved = unitParkingRequest.IsReserved;
            entity.IsActive = unitParkingRequest.IsActive;

            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<bool> SoftDeleteUnitParkingAsync(long unitParkingId, CancellationToken ct = default)
        {
            var entity = await _context.UnitParking.FirstOrDefaultAsync(x => x.Id == unitParkingId);

            if (entity == null)
                return false;

            entity.IsActive = false;
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<bool> BookingReservation(ReservationRequestDTO reservationRequest, CancellationToken ct = default)
        {
            try
            {
                var response = await _context.Database.ExecuteSqlInterpolatedAsync(
                   $@"exec [Inventory].[sp_PropertyReservation]
                        @BookingId = {reservationRequest.BookingId},
                        @UnitId = {reservationRequest.UnitId},
                        @ParkingId = {reservationRequest.ParkingId},
                        @LastUpdatedBy = {reservationRequest.LastUpdatedBy}
                    "
                );
                return true;
            }
            catch (SqlException ex)
            {
                _logger.LogError(ex, "Database error while booking reservation for {BookingId}", reservationRequest.BookingId);
                throw _mapExceptionHandler.map(ex);

            }

        }

        public async Task<bool> CancelReservation(CancelReservationRequestDTO cancelReservationRequestDTO, CancellationToken ct = default)
        {
            try
            {
                var response = await _context.Database.ExecuteSqlInterpolatedAsync(
                   $@"exec [Inventory].[sp_PropertyReservation]
                        @IsCancelled = {cancelReservationRequestDTO.IsCancelled},
                        @BookingId = {cancelReservationRequestDTO.BookingId},
                        @LastUpdatedBy = {cancelReservationRequestDTO.LastUpdatedBy}
                    "
                );

                return true;
            }
            catch (SqlException ex)
            {
                _logger.LogError(ex, "Database error while cancel reservation for {BookingId}", cancelReservationRequestDTO.BookingId);
                throw _mapExceptionHandler.map(ex);

            }

        }

       
    }
}
