using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;

namespace Artemis.RealEstate.Sales.Domain.Repositories
{
    public interface IBookingRepository
    {
        Task<CreateBookingResponse> AddAsync(Booking booking,long? BokkingId, CancellationToken ct =default);

        Task<GetBookingResponse> GetAllBookingAsync(string? search, DateTime? fromDate, DateTime? toDate, int page = 1, int pageSize = 50, CancellationToken ct = default);
        Task<int> CancelBooking(Booking booking, CancellationToken ct = default);

        

    }
}
