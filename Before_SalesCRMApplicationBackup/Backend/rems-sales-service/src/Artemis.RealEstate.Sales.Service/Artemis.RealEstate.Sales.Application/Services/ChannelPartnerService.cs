using Artemis.RealEstate.Sales.Application.DTOs.ChannelPartner;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Repositories;
using AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.Services
{
  public class ChannelPartnerService : IChannelPartnerService
    {
        private readonly IChannelPartnerRepository _channelPartnerRepository;
        private readonly IMapper _mapper;


        public ChannelPartnerService(IChannelPartnerRepository channelPartnerRepository, IMapper mapper)
        {
            _channelPartnerRepository = channelPartnerRepository;
            _mapper = mapper;
        }

        public async Task<long> AddAsync(CreateChannelPartnerFirmDTO channelPartnerRequest)
        {
            var channelPartnerFirm = _mapper.Map<ChannelPartnerFirm>(channelPartnerRequest);
            return await _channelPartnerRepository.AddAsync(channelPartnerFirm);
        }

        public async Task<long> UpdateAsync(UpdateChannelPartnerFirmDTO  channelPartnerRequest)
        {
            var channelPartnerFirm = _mapper.Map<ChannelPartnerFirm>(channelPartnerRequest);
            return await _channelPartnerRepository.UpdateAsync(channelPartnerFirm);

        }

        public async Task<ChannelPartnerFirmPagedDTO> GetAllAsync(string? Search = null, DateTime? fromDate = null, DateTime? toDate = null, int page = 1, int pageSize = 50, CancellationToken ct = default)
        {
            var result = await _channelPartnerRepository.GetAllAsync(Search, fromDate, toDate, page, pageSize, ct);
            var records = _mapper.Map<IEnumerable<ChannelPartnerFirmDTO>>(result.ChannelPartner);
            return new ChannelPartnerFirmPagedDTO { TotalRecords = result.TotalCount, PagedRecords = records };

        }



        public async Task<ChannelPartnerFirmDTO> GetByIdAsync(long firmId, CancellationToken ct = default)
        {
           var firm = await _channelPartnerRepository.GetByIdAsync(firmId);
            return _mapper.Map<ChannelPartnerFirmDTO>(firm);

        }
        public async Task<bool> SoftDeleteAsync(long firmId , CancellationToken ct = default)
        {
            return await _channelPartnerRepository.SoftDeleteAsync(firmId);
        }
        public async Task<long> AddExecutiveAsync(CreateChannelPartnerExecutiveDTO channelPartnerExecutiveRequest)
        {
            var channelPartnerExecutive = _mapper.Map<ChannelPartnerExecutive>(channelPartnerExecutiveRequest);
            return await _channelPartnerRepository.AddExecutiveAsync(channelPartnerExecutive);
        }

        public async Task<long> UpdateExecutiveAsync(UpdateChannelPartnerExecutiveDTO channelPartnerExecutiveRequest)
        {
            var channelPartnerExecutive = _mapper.Map<ChannelPartnerExecutive>(channelPartnerExecutiveRequest);
            return await _channelPartnerRepository.UpdateExecutiveAsync(channelPartnerExecutive);
        }


        public async Task<bool> SoftDeleteExecutivesAsync(long firmId,long executiveId, CancellationToken ct = default)
        {
            return await _channelPartnerRepository.SoftDeleteExecutivesAsync(firmId, executiveId);
        }
       
    }
}
