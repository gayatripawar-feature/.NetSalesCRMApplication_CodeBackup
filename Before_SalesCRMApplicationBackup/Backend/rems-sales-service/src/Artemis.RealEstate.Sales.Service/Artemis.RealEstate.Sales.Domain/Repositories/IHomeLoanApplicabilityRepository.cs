using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;

namespace Artemis.RealEstate.Sales.Domain.Repositories
{
    public interface IHomeLoanApplicabilityRepository
    {
        Task<long> AddOrUpdateAsync(HomeLoanApplicability homeLoanApplicability);

        Task<HomeLoanApplicability> GetByIdAsync(long unitId);
    }
}
