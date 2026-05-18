using Artemis.RealEstate.Inventory.Domain.DTO;
using Artemis.RealEstate.Inventory.Domain.Repositories;
using AutoMapper;
using Microsoft.Extensions.Logging;

namespace Artemis.RealEstate.Inventory.Domain.Services
{
    public class InventoryService : IInventoryService
    {
        private readonly IInventoryRepository _inventoryRepository;
        private readonly IMapper _mapper;
        private readonly ILogger _logger;

        public InventoryService(IInventoryRepository inventoryRepository, IMapper mapper, ILogger<InventoryService> logger)
        {
            _inventoryRepository = inventoryRepository;
            _mapper = mapper;
            _logger = logger;
        }

        public async Task<long> AddAsync(CreatePropertyDTO property)
        {
            return await _inventoryRepository.AddAsync(property);
        }

        public async Task<long> UpdateAsync(UpdatePropertyDTO property)
        {
            return await _inventoryRepository.UpdateAsync(property);
        }

        public async Task<bool> SoftDeleteAsync(long propertyId, CancellationToken ct = default)
        {
            return await _inventoryRepository.SoftDeleteAsync(propertyId);
        }

        public async Task<IEnumerable<PropertyDTO>> GetPropertiesAsync(int page,int pagesize)
        {
            var response = await _inventoryRepository.GetPropertiesAsync(page, pagesize);
            return response;
        }

        public async Task<long> AddSectionAsync(CreatePropertySectionDTO propertySection)
        {
            return await _inventoryRepository.AddSectionAsync(propertySection);
        }

        public async Task<long> UpdateSectionAsync(UpdatePropertySectionDTO propertySection)
        {
            return await _inventoryRepository.UpdateSectionAsync(propertySection);
        }

        public async Task<bool> SoftDeleteSectionAsync(long propertySectionId, CancellationToken ct = default)
        {
            return await _inventoryRepository.SoftDeleteSectionAsync(propertySectionId);
        }

        public async Task<IEnumerable<PropertySectionDTO>> GetPropertySectionAsync(int propertyid, int page, int pagesize)
        {
            return await _inventoryRepository.GetPropertySectionAsync(propertyid, page, pagesize);
        }

        public async Task<UnitDTO> GetPropertyUnitAsync(int propertyid, int sectionid, int unitid)
        {
            var response = await _inventoryRepository.GetPropertyUnitAsync(propertyid, sectionid, unitid);

            if (response?.UnitParking != null)
            {
                response.UnitParking.Area = CalculateArea(response.UnitParking.Area).ToString();
            }

            return response;
        }

        public async Task<long> AddUnitAsync(CreateUnitDTO unit)
        {
            return await _inventoryRepository.AddUnitAsync(unit);
        }

        public async Task<long> UpdateUnitAsync(UpdateUnitDTO unit)
        {
            return await _inventoryRepository.UpdateUnitAsync(unit);
        }

        public async Task<bool> SoftDeleteUnitAsync(long unitId, CancellationToken ct = default)
        {
            return await _inventoryRepository.SoftDeleteUnitAsync(unitId);
        }

        public async Task<long> AddFacilityAsync(CreateFacilityDTO facility)
        {
            return await _inventoryRepository.AddFacilityAsync(facility);
        }

        public async Task<long> UpdateFacilityAsync(UpdateFacilityDTO facility)
        {
            return await _inventoryRepository.UpdateFacilityAsync(facility);
        }

        public async Task<bool> SoftDeleteFacilityAsync(long facilityId, CancellationToken ct = default)
        {
            return await _inventoryRepository.SoftDeleteFacilityAsync(facilityId);
        }

        public async Task<long> AddPropertyFacilityAsync(CreatePropertyFacilityDTO propertyFacility)
        {
            return await _inventoryRepository.AddPropertyFacilityAsync(propertyFacility);
        }

        public async Task<long> UpdatePropertyFacilityAsync(UpdatePropertyFacilityDTO propertyFacility)
        {
            return await _inventoryRepository.UpdatePropertyFacilityAsync(propertyFacility);
        }

        public async Task<bool> SoftDeletePropertyFacilityAsync(long propertyFacilityId, CancellationToken ct = default)
        {
            return await _inventoryRepository.SoftDeletePropertyFacilityAsync(propertyFacilityId);
        }

        public async Task<long> AddPropertyParkingAsync(CreatePropertyParkingDTO propertyParking)
        {
            return await _inventoryRepository.AddPropertyParkingAsync(propertyParking);
        }

        public async Task<long> UpdatePropertyParkingAsync(UpdatePropertyParkingDTO propertyParking)
        {
            return await _inventoryRepository.UpdatePropertyParkingAsync(propertyParking);
        }

        public async Task<bool> SoftDeletePropertyParkingAsync(long propertyParkingId, CancellationToken ct = default)
        {
            return await _inventoryRepository.SoftDeletePropertyParkingAsync(propertyParkingId);
        }

        public async Task<long> AddUnitFacilityAsync(CreateUnitFacilityDTO unitFacility)
        {
            return await _inventoryRepository.AddUnitFacilityAsync(unitFacility);
        }

        public async Task<long> UpdateUnitFacilityAsync(UpdateUnitFacilityDTO unitFacility)
        {
            return await _inventoryRepository.UpdateUnitFacilityAsync(unitFacility);
        }

        public async Task<bool> SoftDeleteUnitFacilityAsync(long unitFacilityId, CancellationToken ct = default)
        {
            return await _inventoryRepository.SoftDeleteUnitFacilityAsync(unitFacilityId);
        }

        public async Task<long> AddUnitParkingAsync(CreateUnitParkingDTO unitParking)
        {
            return await _inventoryRepository.AddUnitParkingAsync(unitParking);
        }

        public async Task<long> UpdateUnitParkingAsync(UpdateUnitParkingDTO unitParking)
        {
            return await _inventoryRepository.UpdateUnitParkingAsync(unitParking);
        }

        public async Task<bool> SoftDeleteUnitParkingAsync(long unitParkingId, CancellationToken ct = default)
        {
            return await _inventoryRepository.SoftDeleteUnitParkingAsync(unitParkingId);
        }

        public async Task<bool> BookingReservationAsync(ReservationRequestDTO reservationRequest, CancellationToken ct = default)
        {
            try
            {
                return await _inventoryRepository.BookingReservation(reservationRequest, ct);
            }
            catch (Exception)
            {
                throw;
            }
        }

        public async Task<bool> CancelReservationAsync(CancelReservationRequestDTO cancelReservationRequest, CancellationToken ct = default)
        {
            try
            {
                return await _inventoryRepository.CancelReservation(cancelReservationRequest, ct);
            }
            catch (Exception)
            {
                throw;
            }
        }

        private static decimal CalculateArea(string dimension)
        {
            if (string.IsNullOrWhiteSpace(dimension))
                return 0;

            string[] dimensions = dimension.Split('*');
            decimal area = 1;

            foreach (var item in dimensions)
            {
                if (decimal.TryParse(item.Trim(), out decimal value))
                {
                    area *= value;
                }
            }

            return area;
        }

    }
}
