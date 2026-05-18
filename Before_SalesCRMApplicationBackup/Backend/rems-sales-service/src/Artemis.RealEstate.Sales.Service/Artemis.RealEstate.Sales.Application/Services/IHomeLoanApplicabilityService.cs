using Artemis.RealEstate.Sales.Application.DTOs;
using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using Artemis.RealEstate.Sales.Application.DTOs.Leads;
using Artemis.RealEstate.Sales.Domain.Entities;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public interface IHomeLoanApplicabilityService
    {
        Task<object> CreateOrUpdateAsync(HomeLoanApplicabilityDTO homeLoanApplicability, CancellationToken ct = default);
        Task<object> GetByIdAsync(long unitId);
    }
}
