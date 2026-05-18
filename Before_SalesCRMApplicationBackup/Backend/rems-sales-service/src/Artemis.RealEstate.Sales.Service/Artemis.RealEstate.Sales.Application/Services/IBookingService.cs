using Artemis.RealEstate.Sales.Application.DTOs;
using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public interface IBookingService
    {
        Task<object> CreateAsync(CreateBooking booking, CancellationToken ct = default);

        Task<AgreementCalculationDTO> GetAgreementCalculation(decimal superBuiltUpArea, decimal squareFeetRate, decimal stampDutyPercentage);

        Task<GetBookingDTO> GetAll(string? search = null, DateTime? fromDate = null, DateTime? toDate = null, int page = 1, int pageSize = 50, CancellationToken ct = default);

        Task<bool> CancelBookingAsync(CancelBookingDTO cancelBookingDTO,CancellationToken ct = default);

       
    }
}
