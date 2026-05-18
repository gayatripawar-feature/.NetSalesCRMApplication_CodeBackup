using Artemis.RealEstate.Sales.Application.DTOs.Enquiries;
using Artemis.RealEstate.Sales.Application.DTOs.Leads;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Repositories;
using AutoMapper;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public class EnquiryService : IEnquiryService
    {
        private readonly IEnquiryRepository _enquiryRepository;
        private readonly IMapper _mapper;

        public EnquiryService(IEnquiryRepository enquiryRepository, IMapper mapper)
        {
            _mapper = mapper;
            _enquiryRepository = enquiryRepository;
        }

        public Task<long> CreateAsync(CreateEnquiryDTO enquiryRequest, CancellationToken ct = default)
        {
            var enquiry = _mapper.Map<Enquiry>(enquiryRequest);
            return _enquiryRepository.CreateAsync(enquiry);
        }

        public async Task<bool> UpdateAsync(UpdateEnquiryDTO enquiryRequest, CancellationToken ct = default)
        {
            var enquiry = _mapper.Map<Enquiry>(enquiryRequest);
            return await _enquiryRepository.UpdateAsync(enquiry);
        }

        public async Task<EnquiryWithEngagementDetailsDTO> GetByIdAsync(long enquiryId, CancellationToken ct = default)
        {
            var enquiry = await _enquiryRepository.GetByIdAsync(enquiryId);
            return _mapper.Map<EnquiryWithEngagementDetailsDTO>(enquiry);
        }

      
        public async Task<EnquiryWithEngagementDetailsPagedDTO> GetAllAsync(  string? source = null, string? status = null,string? search = null, string? assignedTo = null, DateTime? fromDate = null, DateTime? toDate = null, int page = 1, int pageSize = 50, CancellationToken ct = default)
        {
            var result = await _enquiryRepository.GetAllAsync(   source, status,search, assignedTo , fromDate, toDate, page, pageSize, ct);
            var records = _mapper.Map<IEnumerable<EnquiryWithEngagementDetailsDTO>>(result.Items);

            return new EnquiryWithEngagementDetailsPagedDTO { TotalRecords = result.TotalCount, PagedRecords = records };
        }

        public Task<long> CreateEngagementAsync(EnquiryEngagementDTO engagementRequest, CancellationToken ct = default)
        {
            var engagement = _mapper.Map<EnquiryEngagement>(engagementRequest);
            return _enquiryRepository.CreateEngagementAsync(engagement);
        }

         public async Task<long> UpdateReactivationStatusAsync(EnquiryReactivationStatusDTO reactivationDecision, CancellationToken ct = default)
         {
            var reactivationStatus = _mapper.Map<EnquiriesReactivation>(reactivationDecision);
            return await _enquiryRepository.UpdateReactivationStatusAsync(reactivationStatus, default);
         }

        public async Task<long> CreateReactivatedEnquiriesAsync(EnquiryReactivationRequestDTO reactivatedEnquiries, CancellationToken ct = default)
        {
            var reactivationEnquiries = _mapper.Map<EnquiriesReactivation>(reactivatedEnquiries);
            return await _enquiryRepository.CreateReactivatedEnquiriesAsync(reactivationEnquiries, default);

        }
    }
}
