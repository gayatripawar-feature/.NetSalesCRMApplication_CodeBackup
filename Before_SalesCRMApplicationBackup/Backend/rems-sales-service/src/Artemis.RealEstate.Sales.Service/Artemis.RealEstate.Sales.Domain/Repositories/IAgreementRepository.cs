using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Repositories
{
   public interface IAgreementRepository
    {
        Task<long> AddAsync(Agreement agreement);

        Task<long> UpdateAgreementAsync(Agreement agreement);
        Task<long> UpdateChecklistAsync(long agreementId, List<AgreementChecklist> checklistItems);

        Task<GetPagedAgreementResponse> GetAllAsync(string? Search = null,DateTime? fromDate = null,
                                                                                    DateTime? toDate = null, int page = 1,
                                                                                    int pageSize = 50, CancellationToken ct = default);

        Task<AgreementDetails> GetByIdAsync(long agreementId, CancellationToken ct = default);

        Task<IEnumerable<AgreementPOANames>> GetPOAAsync(long propertyId, CancellationToken ct = default);

        Task<IEnumerable<AgreementLocationDetails>> GetLocationAsync(long propertyId, CancellationToken ct = default);

        Task<IEnumerable<AgreementChecklistDetails>> GetChecklistDetailsAsync(long agreementId, CancellationToken ct = default);
    }
}
