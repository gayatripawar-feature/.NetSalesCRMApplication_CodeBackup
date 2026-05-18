using Artemis.RealEstate.Sales.Application.DTOs;
using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using Artemis.RealEstate.Sales.Application.DTOs.HomeLoan;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Exceptions;
using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Artemis.RealEstate.Sales.Domain.Settings;
using Artemis.RealEstate.Sales.Domain.Utilities;
using AutoMapper;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public class BookingService : IBookingService
    {
        private readonly IBookingRepository _bookingRepository;
        private readonly IInventoryService _inventoryService;
        private readonly IMapper _mapper;
        private readonly IOptions<List<DownStreamApiSettings>> _options;
        private readonly HttpClient _httpClient;
        private readonly ILogger<BookingService> _logger;
        public BookingService(IBookingRepository bookingRepository, IInventoryService inventoryService, IMapper mapper, HttpClient httpClient,
        IOptions<List<DownStreamApiSettings>> option, ILogger<BookingService> logger)
        {
            _bookingRepository = bookingRepository;
            _inventoryService = inventoryService;
            _mapper = mapper;
            _options = option;
            _httpClient = httpClient;
            _logger = logger;
        }

        public async Task<object> CreateAsync(CreateBooking booking, CancellationToken ct = default)
        {
            try
            {
                var bookingDetail = MapCreateBooking(booking);

                int propertyId = booking.PropertyId;
                string lastUpdatedBy = booking.LastUpdatedBy;

                var createResponse = await _bookingRepository.AddAsync(bookingDetail, booking.BookingId, ct);

                if (createResponse != null)
                {
                    var inventoryResponse = createResponse.BookedInventoryData;
                    long bookingId = inventoryResponse.BookingId;
                    int unitId = inventoryResponse.UnitId;
                    int? parkingId = inventoryResponse.ParkingId;

                    var updateInventoryResponse =await _inventoryService.ReserveInventory(propertyId, bookingId, unitId, parkingId, lastUpdatedBy);

                    return createResponse.BookingData;
                }
                return createResponse.BookingData;
            }
            catch (Exception)
            {
                throw;
            }
        }


        public async Task<GetBookingDTO> GetAll(string? search = null, DateTime? fromDate = null, DateTime? toDate = null, int page = 1, int pageSize = 50, CancellationToken ct = default)
        {
            try
            {
                List<BookingDTO> bookingDTOs = new List<BookingDTO>();
                var response = await _bookingRepository.GetAllBookingAsync(search, fromDate, toDate, page, pageSize, ct);
                int count = response.TotalRecords;
                foreach (var item in response.PagedRecords)
                {
                    UnitDTO? unitResponse = null;
                    if (item.PropertyId != 0 && item.SectionId.HasValue && item.UnitId.HasValue)
                    {
                        unitResponse = await _inventoryService.GetUnitDetails(item.PropertyId, item.SectionId.Value, item.UnitId.Value);
                    }

                    var dtoResponse = MapBooking(item, unitResponse);
                    bookingDTOs.Add(dtoResponse);
                }

                return new GetBookingDTO()
                {
                    PagedRecords = bookingDTOs,
                    TotalRecords = count
                };
            }
            catch (Exception)
            {
                throw;
            }

        }

        public async Task<AgreementCalculationDTO> GetAgreementCalculation(decimal superBuiltUpArea, decimal squareFeetRate, decimal stampDutyPercentage)
        {
            var calculation = CalculateAgreementCost(superBuiltUpArea, squareFeetRate, stampDutyPercentage);
            return calculation;
        }

        private AgreementCalculationDTO CalculateAgreementCost(decimal superBuiltUpArea, decimal squareFeetRate, decimal stampDutyPercentage)
        {
            decimal agreementCost;
            decimal stampDuty;
            decimal registrationFees;
            decimal gstAmount;

            agreementCost = superBuiltUpArea * squareFeetRate;
            stampDuty = agreementCost * (stampDutyPercentage / 100m);
            gstAmount = agreementCost * 0.05m;
            if (agreementCost <= 3000000)
            {
                registrationFees = agreementCost * 0.01m;
            }
            else
            {
                registrationFees = 30000;
            }

            return new AgreementCalculationDTO()
            {
                AgreementCost = agreementCost,
                StampDuty = stampDuty,
                RegistrationFee = registrationFees,
                GSTAmount = gstAmount
            };
        }

        private BookingDTO MapBooking(Booking booking, UnitDTO? unit)
        {
            if (booking == null) return null;

            return new BookingDTO
            {
                Id = booking.Id,
                BookingDate = booking.BookingDate,
                BookingAmount = booking.BookingAmount,
                PaymentMode = booking.PaymentMode,
                TransactionId = booking.TransactionId,
                BankName = booking.BankName,
                BranchName = booking.BranchName,
                ChequeNo = booking.ChequeNo,
                ChequeDate = booking.ChequeDate,
                PropertyId = booking.PropertyId,
                SectionId = booking.SectionId,
                UnitId = booking.UnitId,
                ParkingId = booking.ParkingId,
                FinalSquareFtRate = booking.FinalSquareFtRate,
                AgreementCost = booking.AgreementCost,
                RegistrationFees = booking.RegistrationFees,
                StampDuty = booking.StampDuty,
                GSTAmount = booking.GSTAmount,
                FundingType = booking.FundingType,
                LastUpdatedBy = booking.LastUpdatedBy,
                LastUpdatedDate = booking.LastUpdatedDate,

                Enquiry = booking.Enquiry == null
                    ? null
                    : new EnquiryDTO
                    {
                        Id = booking.Enquiry.Id,
                        Source = booking.Enquiry.Source
                    },


                Allotees = booking.Allotees?
                    .Select(allotee => new AlloteeDTO
                    {
                        Id = allotee.Id,

                        AlloteeType = allotee.AlloteeType == null
                            ? null
                            : new AlloteeTypeDTO
                            {
                                Id = allotee.AlloteeType.Id,
                                TypeName = allotee.AlloteeType.TypeName
                            },

                        Customer = allotee.Customer == null
                            ? null
                            : new CustomerDTO
                            {
                                Id = allotee.Customer.Id,
                                FirstName = allotee.Customer.FirstName,
                                MiddleName = allotee.Customer.MiddleName,
                                LastName = allotee.Customer.LastName,
                                DateOfBirth = allotee.Customer.DateOfBirth,
                                PanNo = allotee.Customer.PanNo,
                                AadharNo = allotee.Customer.AadharNo,
                                Phone = allotee.Customer.Phone,
                                AlternateNo = allotee.Customer.AlternateNo,
                                Email = allotee.Customer.Email,
                                Whatsapp = allotee.Customer.Whatsapp,
                                Address = allotee.Customer.Address,
                                City = allotee.Customer.City,
                                State = allotee.Customer.State,
                                PinCode = allotee.Customer.PinCode,
                                Occupation = allotee.Customer.Occupation,
                                IsActive = allotee.Customer.IsActive,
                                LastUpdatedBy = allotee.Customer.LastUpdatedBy,
                                LastUpdatedDate = allotee.Customer.LastUpdatedDate,

                                Documents = allotee.Customer.Documents?
                                    .Select(doc => new DocumentDTO
                                    {
                                        Id = doc.Id,
                                        CustomerId = doc.CustomerId,
                                        DocumentUrl = doc.DocumentUrl,
                                        UploadedDate = doc.UploadedDate,

                                        DocumentType = doc.DocumentType == null
                                            ? null
                                            : new DocumentTypeDTO
                                            {
                                                Id = doc.DocumentType.Id,
                                                TypeName = doc.DocumentType.DocumentTypeName
                                            }
                                    })
                                    .ToList() ?? new()
                            }
                    })
                    .ToList() ?? new(),
                Unit = unit,

                HomeLoanDetails = booking.HomeLoanDetails == null
                  ? null
                   : new HomeLoanDetailsDTO
                   {
                       LoanAccountNo = booking.HomeLoanDetails.LoanAccountNo,
                       LoanAmount = booking.HomeLoanDetails.LoanAmount,
                       SanctionLetterUrl = booking.HomeLoanDetails.SanctionLetterUrl,
                       BankName = booking.HomeLoanDetails.BankName ?? string.Empty,
                       BankerName = booking.HomeLoanDetails.BankerName ?? string.Empty,
                       BankerMobileNo = booking.HomeLoanDetails.BankerMobileNo ?? string.Empty
                   }
            };
        }

        private Booking MapCreateBooking(CreateBooking createBooking)
        {
            var booking = new Booking
            {
                EnquiryId = createBooking.EnquiryId,
                BookingDate = createBooking.BookingDate,
                BookingAmount = createBooking.BookingAmount,
                PaymentMode = createBooking.PaymentMode,
                TransactionId = createBooking.TransactionId,
                BankName = createBooking.BankName,
                BranchName = createBooking.BranchName,
                ChequeNo = createBooking.ChequeNo,
                ChequeDate = createBooking.ChequeDate,
                LastUpdatedBy = createBooking.LastUpdatedBy,
                LastUpdatedDate = DateTime.Now,
                PropertyId = createBooking.PropertyId,
                SectionId = createBooking.SectionId,
                UnitId = createBooking.UnitId,
                ParkingId = createBooking.ParkingId,
                FinalSquareFtRate = createBooking.FinalSquareFtRate,
                AgreementCost = createBooking.AgreementCost,
                StampDuty = createBooking.StampDuty,
                RegistrationFees = createBooking.RegistrationFees,
                GSTAmount = createBooking.GSTAmount,
                FundingType = createBooking.FundingType,
            };


            if (createBooking.Customers != null && createBooking.Customers.Any())
            {
                foreach (var dto in createBooking.Customers)
                {
                    booking.AddCustomer(new Customer
                    {
                        FirstName = dto.FirstName,
                        MiddleName = dto.MiddleName ?? string.Empty,
                        LastName = dto.LastName,
                        DateOfBirth = dto.DateOfBirth,
                        PanNo = dto.PanNo,
                        AadharNo = dto.AadharNo,
                        Phone = dto.Phone,
                        AlternateNo = dto.AlternateNo,
                        Whatsapp = dto.Whatsapp,
                        Email = dto.Email ?? string.Empty,
                        Address = dto.Address ?? string.Empty,
                        City = dto.City ?? string.Empty,
                        State = dto.State ?? string.Empty,
                        PinCode = dto.PinCode,
                        Occupation = dto.Occupation ?? string.Empty,
                        IsActive = dto.IsActive ?? true,
                        LastUpdatedBy = dto.LastUpdatedBy,
                        AlloteeTypeName = dto.AlloteeTypeName
                    });
                }
            }

            return booking;
        }
    
        public async Task<bool> CancelBookingAsync(CancelBookingDTO cancelBookingDTO, CancellationToken ct = default)
        {
            try
            {
                var bookingDTO = MapCancelBooking(cancelBookingDTO);
                var bookingId = cancelBookingDTO.BookingId;
                var lastUpdatedBy = cancelBookingDTO.LastUpdatedBy;
                var propertyId = cancelBookingDTO.PropertyId;
                var response = await _bookingRepository.CancelBooking(bookingDTO);
                if (response > 0)
                {
                    return await _inventoryService.CancelReservation(propertyId,bookingId,lastUpdatedBy);
                }
                return false;
            }
            catch (Exception)
            {
                throw;
            }
      
        }

        private Booking MapCancelBooking(CancelBookingDTO cancelBooking)
        {
            return new Booking()
            {
                Id = cancelBooking.BookingId,
                CancellationReason = cancelBooking.CancellationReason,
                CancellationDate = DateTime.Now,
                IsCancelled = true,
                LastUpdatedBy = cancelBooking.LastUpdatedBy,
                LastUpdatedDate = DateTime.Now
            };
        }

      }
}
