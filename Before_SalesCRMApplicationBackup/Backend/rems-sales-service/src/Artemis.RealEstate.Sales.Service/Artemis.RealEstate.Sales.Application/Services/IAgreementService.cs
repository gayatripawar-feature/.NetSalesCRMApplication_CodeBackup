using Artemis.RealEstate.Sales.Application.DTOs.Agreement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public interface IAgreementService
    {
        Task<long> AddAsync(CreateAgreementDTO agreementRequest);

        Task<long> UpdateAgreementAsync(UpdateAgreementDTO agreementRequest);
        Task<long> UpdateChecklistAsync(long agreementId, UpdateAgreementChecklistRequestDTO checklistRequest);
        Task<AgreementPagedDTO> GetAllAsync(string? search = null,DateTime? fromDate = null,DateTime? toDate = null,
                                            int page = 1,int pageSize = 50,CancellationToken ct = default);

        Task<AgreementDTO> GetByIdAsync(long agreementId, CancellationToken ct = default);
        Task<List<POANamesDTO>> GetPOAAsync(long propertyId, CancellationToken ct = default);
        Task<List<AgreementLocationDTO>> GetLocationAsync(long propertyId, CancellationToken ct = default);

        Task<List<ChecklistDTO>> GetChecklistDetailsAsync (long agreementId , CancellationToken ct = default);

    }
}
