using Artemis.RealEstate.Inventory.Domain.DTO;

namespace Artemis.RealEstate.Inventory.Domain.Repositories
{
    public interface IInventoryRepository
    {
        Task<long> AddAsync(CreatePropertyDTO property);
        Task<long> UpdateAsync(UpdatePropertyDTO property);
        Task<bool> SoftDeleteAsync(long propertyId, CancellationToken ct = default);
        Task<IEnumerable<PropertyDTO>> GetPropertiesAsync(int page,int pagesize);
        Task<long> AddSectionAsync(CreatePropertySectionDTO propertySection);
        Task<long> UpdateSectionAsync(UpdatePropertySectionDTO propertySection);
        Task<bool> SoftDeleteSectionAsync(long propertySectionId, CancellationToken ct = default);
        Task<IEnumerable<PropertySectionDTO>> GetPropertySectionAsync(int propertyid, int page, int pagesize);
        Task<UnitDTO> GetPropertyUnitAsync(int propertyid, int sectionid, int unitid);
        Task<long> AddUnitAsync(CreateUnitDTO unit);
        Task<long> UpdateUnitAsync(UpdateUnitDTO unit);
        Task<bool> SoftDeleteUnitAsync(long unitId, CancellationToken ct = default);
        Task<long> AddFacilityAsync(CreateFacilityDTO facility);
        Task<long> UpdateFacilityAsync(UpdateFacilityDTO facility);
        Task<bool> SoftDeleteFacilityAsync(long facilityId, CancellationToken ct = default);
        Task<long> AddPropertyFacilityAsync(CreatePropertyFacilityDTO propertyFacility);
        Task<long> UpdatePropertyFacilityAsync(UpdatePropertyFacilityDTO propertyFacility);
        Task<bool> SoftDeletePropertyFacilityAsync(long propertyFacilityId, CancellationToken ct = default);
        Task<long> AddPropertyParkingAsync(CreatePropertyParkingDTO propertyParking);
        Task<long> UpdatePropertyParkingAsync(UpdatePropertyParkingDTO propertyParking);
        Task<bool> SoftDeletePropertyParkingAsync(long propertyParkingId, CancellationToken ct = default);
        Task<long> AddUnitFacilityAsync(CreateUnitFacilityDTO unitFacility);
        Task<long> UpdateUnitFacilityAsync(UpdateUnitFacilityDTO unitFacility);
        Task<bool> SoftDeleteUnitFacilityAsync(long unitFacilityId, CancellationToken ct = default);
        Task<long> AddUnitParkingAsync(CreateUnitParkingDTO unitParking);
        Task<long> UpdateUnitParkingAsync(UpdateUnitParkingDTO unitParking);
        Task<bool> SoftDeleteUnitParkingAsync(long unitParkingId, CancellationToken ct = default);

        Task<bool> BookingReservation(ReservationRequestDTO reservationRequest, CancellationToken ct = default);

        Task<bool> CancelReservation(CancelReservationRequestDTO cancelReservationRequestDTO, CancellationToken ct = default);

    }
}
