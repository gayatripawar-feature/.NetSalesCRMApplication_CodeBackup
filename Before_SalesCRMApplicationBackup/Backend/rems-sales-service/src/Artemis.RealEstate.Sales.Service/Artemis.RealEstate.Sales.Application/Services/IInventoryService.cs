using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using Artemis.RealEstate.Sales.Domain.Entities;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public interface IInventoryService
    {
        Task<bool> ReserveInventory(int propertyId,long bookingId,int unitId,int? parkingId,string lastUpdatedBy);
        Task<UnitDTO> GetUnitDetails(int propertyId, int sectionId, int unitId);
        Task<bool> CancelReservation(long propertyId,long bookingId, string lastUpdatedBy);
    }
}
