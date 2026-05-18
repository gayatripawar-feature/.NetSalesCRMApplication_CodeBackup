using Artemis.RealEstate.Sales.Application.DTOs;
using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using Artemis.RealEstate.Sales.Application.DTOs.Leads;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Artemis.RealEstate.Sales.Domain.Settings;
using AutoMapper;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System.Net.Http.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public class HomeLoanApplicabilityService : IHomeLoanApplicabilityService
    {
        private readonly IHomeLoanApplicabilityRepository _homeLoanApplicabilityRepository;
        private readonly IMapper _mapper;
        private readonly IOptions<DownStreamApiSettings> _options;
        private readonly HttpClient _httpClient;
        private readonly ILogger<BookingService> _logger;

        public HomeLoanApplicabilityService(IHomeLoanApplicabilityRepository homeLoanApplicabilityRepository, IMapper mapper, HttpClient httpClient,
        IOptions<DownStreamApiSettings> option,ILogger<BookingService> logger)
        {
            _homeLoanApplicabilityRepository = homeLoanApplicabilityRepository;
            _mapper = mapper;
            _options = option;
            _httpClient = httpClient;
            _logger = logger;
        }

        public async Task<object> CreateOrUpdateAsync(HomeLoanApplicabilityDTO homeLoanApplicability, CancellationToken ct = default)
        {
            var homeLoanApplicabilityDetail = MapCreateHomeLoanApplicability(homeLoanApplicability);
            try
            {
                var createResponse = await _homeLoanApplicabilityRepository.AddOrUpdateAsync(homeLoanApplicabilityDetail);

                if(homeLoanApplicability.Id > 0)
                {
                    return new ResponseDTO<object>
                    {
                        Success = true,
                        Data = createResponse,
                        Message = "HomeLoanApplicability updated successfully"
                    };

                }
                else
                {
                    return new ResponseDTO<object>
                    {
                        Success = true,
                        Data = createResponse,
                        Message = "HomeLoanApplicability created successfully"
                    };

                }
            }
            catch (Exception ex)
            {
                if (ex.Message.StartsWith("HomeLoanApplicability_Error:"))
                {
                    return new ResponseDTO<object>
                    {
                        Success = false,
                        Message = ex.Message.Replace("HomeLoanApplicability_Error:", "").Trim()
                    };
                }

                _logger.LogError(ex.Message);

                return new ResponseDTO<object>
                {
                    Success = false,
                    Message = "Something went wrong while creating HomeLoanApplicability"
                };
            }
        }

        public async Task<object> GetByIdAsync(long unitId)
        {
            try
            {
                var response = await _homeLoanApplicabilityRepository.GetByIdAsync(unitId);

                return new ResponseDTO<object>
                {
                    Success = true,
                    Data = response,
                    Message = "HomeLoanApplicability successfully found"
                };
            }
            catch (Exception ex)
            {
                if (ex.Message.StartsWith("HomeLoanApplicability_Error:"))
                {
                    return new ResponseDTO<object>
                    {
                        Success = false,
                        Message = ex.Message.Replace("HomeLoanApplicability_Error:", "").Trim()
                    };
                }

                _logger.LogError(ex.Message);

                return new ResponseDTO<object>
                {
                    Success = false,
                    Message = "Something went wrong while getting HomeLoanApplicability"
                };
            }

        }

        private HomeLoanApplicability MapCreateHomeLoanApplicability(HomeLoanApplicabilityDTO createHomeLoanApplicabilityDTO)
        {
            var booking = new HomeLoanApplicability
            {
                Id = createHomeLoanApplicabilityDTO.Id,
                UnitId = createHomeLoanApplicabilityDTO.UnitId,
                BankId = createHomeLoanApplicabilityDTO.BankId,
                BankerId = createHomeLoanApplicabilityDTO.BankerId,
                LoanAccountNo = createHomeLoanApplicabilityDTO.LoanAccountNo,
                LoanAmount = createHomeLoanApplicabilityDTO.LoanAmount,
                HardCopyCollected = createHomeLoanApplicabilityDTO.HardCopyCollected,
                SanctionLetterUrl = createHomeLoanApplicabilityDTO.SanctionLetterUrl
            };

            return booking;
        }

    }
}
