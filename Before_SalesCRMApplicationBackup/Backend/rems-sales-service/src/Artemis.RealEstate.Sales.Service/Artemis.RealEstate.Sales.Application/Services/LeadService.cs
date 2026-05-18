using Artemis.RealEstate.Sales.Application.DTOs.Leads;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Artemis.RealEstate.Sales.Domain.ValueObjects;
using AutoMapper;
using Microsoft.Extensions.Logging;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public class LeadService : ILeadService
    {
        private readonly ILeadRepository _leadRepository;
        private readonly IMapper _mapper;
        private readonly ILogger<LeadService> _logger;

        public LeadService(ILeadRepository leadRepository, IMapper mapper, ILogger<LeadService> logger)
        {
            _leadRepository = leadRepository;
            _mapper = mapper;
            _logger = logger;
        }
        public async Task<long> AddAsync(CreateLeadDTO leadRequest)
        {
            var lead = _mapper.Map<Lead>(leadRequest);
            lead.Status = LeadStatus.UNASSIGNED.ToString();
            lead.SetLeadSource(leadRequest.Source);
            return await _leadRepository.AddAsync(lead);
        }

        public async Task<long> UpdateAsync(UpdateLeadDTO leadRequest)
        {
            var lead = _mapper.Map<Lead>(leadRequest);
            lead.SetLeadSource(leadRequest.Source);
            return await _leadRepository.UpdateAsync(lead);
        }
        public async Task<bool> SoftDeleteAsync(long leadId, CancellationToken ct = default)
        {
            return await _leadRepository.SoftDeleteAsync(leadId);
        }

        public async Task<LeadWithEngagementDetailsPagedDTO> GetAllAsync( string? search = null, string? source = null, string? status = null,string? assignedTo = null,  DateTime? fromDate = null, DateTime? toDate = null, int page = 1, int pageSize = 50, CancellationToken ct = default)
        {

            var result = await _leadRepository.GetAllAsync( search, source, status,assignedTo,  fromDate, toDate, page, pageSize, ct);
            
            var records = _mapper.Map<IEnumerable<LeadWithEngagementDetailsDTO>>(result.Leads);
            return new LeadWithEngagementDetailsPagedDTO { TotalRecords = result.TotalCount, PagedRecords = records };
        }

        public async Task<LeadWithEngagementDetailsDTO> GetByIdAsync(long leadId, CancellationToken ct = default)
        {
            var lead = await _leadRepository.GetByIdAsync(leadId);
            return _mapper.Map<LeadWithEngagementDetailsDTO>(lead);
        }

        public async Task<long> AssignLeadToSalesAsync(LeadAssignmentDTO assignmentRequest, CancellationToken ct = default)
        {
            var leadEngagement = _mapper.Map<LeadEngagement>(assignmentRequest);
            leadEngagement.AssignSales();
            //TODO: Get existing assigned entries and REASSIGN if needed
            return await _leadRepository.AssignLeadToSalesAsync(leadEngagement, default);
        }

        public async Task<long> AddLeadEngagementAsync(LeadEngagementDTO leadEngagement)
        {
            var engagement = _mapper.Map<LeadEngagement>(leadEngagement);
            engagement.SetEngagementStatus(leadEngagement.Status);
            engagement.SetLeadType(leadEngagement.Type);
            return await _leadRepository.AddLeadEngagementAsync(engagement);
        }

        public async Task<long> UpdateReactivationStatusAsync(ReactivationStatusDTO reactivationDecision, CancellationToken ct = default)
        {
            var reactivationStatus = _mapper.Map<LeadReactivation>(reactivationDecision);
            return await _leadRepository.UpdateReactivationStatusAsync(reactivationStatus, default);
        }

        public async Task<long> CreateReactivatedLeadAsync(ReactivatedLeadDTO reactivatedLead, CancellationToken ct = default)
        {
            var reactivationLead = _mapper.Map<LeadReactivation>(reactivatedLead);
            return await _leadRepository.CreateReactivatedLeadAsync(reactivationLead, default);

        }
    }
}
