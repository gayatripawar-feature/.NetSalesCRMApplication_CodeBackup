using Artemis.RealEstate.Sales.Application.DTOs.Agreement;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Artemis.RealEstate.Sales.Domain.ValueObjects;
using AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using AgreementBookingDTO = Artemis.RealEstate.Sales.Application.DTOs.Agreement.BookingDTO;
using AgreementUnitDTO = Artemis.RealEstate.Sales.Application.DTOs.Agreement.UnitDTO;
using InventoryUnitDTO = Artemis.RealEstate.Sales.Application.DTOs.Booking.UnitDTO;
using AgreementParkingDTO = Artemis.RealEstate.Sales.Application.DTOs.Agreement.ParkingDTO;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public class AgreementService : IAgreementService
    {
        private readonly IAgreementRepository _agreementRepository;
        private readonly IInventoryService _inventoryService;
        private readonly IMapper _mapper;


        public AgreementService(IAgreementRepository agreementRepository, IMapper mapper, IInventoryService inventoryService)
        {
            _agreementRepository = agreementRepository;
            _mapper = mapper;
            _inventoryService = inventoryService;
        }

        public async Task<long> AddAsync(CreateAgreementDTO agreementRequest)
        {
            var agreement = _mapper.Map<Agreement>(agreementRequest);
            return await _agreementRepository.AddAsync(agreement);
        }


        public async Task<long> UpdateAgreementAsync(UpdateAgreementDTO agreementRequest)
        {
            var agreement = _mapper.Map<Agreement>(agreementRequest);
            agreement.Id = agreementRequest.AgreementId;
            return await _agreementRepository.UpdateAgreementAsync(agreement);
        }

        public async Task<long> UpdateChecklistAsync(long agreementId, UpdateAgreementChecklistRequestDTO checklistRequest)
        {
            var checklist = _mapper.Map<List<AgreementChecklist>>(checklistRequest.ChecklistItems);
            return await _agreementRepository.UpdateChecklistAsync(agreementId, checklist);
        }

        public async Task<AgreementPagedDTO> GetAllAsync(string? Search = null, DateTime? fromDate = null, DateTime? toDate = null, int page = 1, int pageSize = 50, CancellationToken ct = default)
        {
            var result = await _agreementRepository.GetAllAsync(Search, fromDate, toDate, page, pageSize, ct);
            var records = await MapToAgreementPagedDTO(result);
            return records;
        }

        private async Task<AgreementPagedDTO> MapToAgreementPagedDTO(GetPagedAgreementResponse getPagedAgreementResponse)
        {
            AgreementPagedDTO agreementPagedDTO = new AgreementPagedDTO();
            foreach (var agreement in getPagedAgreementResponse.Agreements)
            {
                InventoryUnitDTO? unitResponse = null;
                AgreementParkingDTO? parkingDto = null;

                if (agreement.PropertyId.HasValue &&
                    agreement.SectionId.HasValue &&
                    agreement.UnitId.HasValue)
                {
                    unitResponse = await _inventoryService.GetUnitDetails(
                        agreement.PropertyId.Value,
                        agreement.SectionId.Value,
                        agreement.UnitId.Value
                    );
                    if (unitResponse?.UnitParking != null)
                    {
                        parkingDto = new AgreementParkingDTO
                        {
                            ParkingId = unitResponse.UnitParking.ParkingId,
                            ParkingType = unitResponse.UnitParking.ParkingType
                        };
                    }
                }
                    
                    var dto = new AgreementDTO
                    {
                        // Agreement 
                        AgreementId = agreement.AgreementId,
                        AgreementStatus = agreement.AgreementStatus,
                        AgreementDate = agreement.AgreementDate,
                        AgreementTime = agreement.AgreementTime,
                        AgreementNumber = agreement.AgreementNumber,
                        ChecklistStatus = agreement.ChecklistStatus,
                        AgreementLocation = agreement.AgreementLocation,
                        AgreementLocationId = agreement.AgreementLocationId,
                        AssignedPOAId = agreement.AssignedPOAId,
                        ApprovedBy = agreement.ApprovedBy,
                        ApprovedDate = agreement.ApprovedDate,
                        Remarks = agreement.Remarks,
                        CreatedBy = agreement.CreatedBy,
                        LastUpdatedBy = agreement.LastUpdatedBy,
                        CreatedAt = agreement.CreatedAt,
                        LastUpdatedDate = agreement.LastUpdatedDate,

                        Booking = new AgreementBookingDTO
                        {
                            BookingId = agreement.BookingId,
                            BookingDate = agreement.BookingDate,
                            AgreementValue = agreement.AgreementValue,
                            Rate = agreement.Rate,
                            AllotteeName = agreement.AllotteeName,
                            CoAllotteeName = agreement.CoAllotteeName,
                            Email = agreement.Email,
                            Phone = agreement.Phone,

                            Parking = parkingDto
                        },

                        Unit = new AgreementUnitDTO
                        {
                            UnitId = unitResponse?.UnitId ?? agreement.UnitId,
                            FlatNo = unitResponse?.UnitNumber,
                            Floor = unitResponse?.FloorNumber,
                            FlatType = unitResponse?.UnitType
                        },

                        // Lists
                        POAHoldersNames = agreement.POAHoldersNames,
                        Checklists = agreement.Checklists
                        .Select(x => new ChecklistDTO
                        {
                            ChecklistId = x.ChecklistId,
                            Name = x.Name,
                            ChecklistType = x.ChecklistType,
                            IsCompleted = x.IsCompleted
                        })
                       .ToList()
                    };
                    agreementPagedDTO.PagedRecords.Add(dto);
                }

                agreementPagedDTO.TotalRecords = getPagedAgreementResponse.Count;
                return agreementPagedDTO;
            }

        

        public async Task<AgreementDTO> GetByIdAsync(long agreementId, CancellationToken ct = default)
        {
            var agreement = await _agreementRepository.GetByIdAsync(agreementId);
            if (agreement == null) return null;

            InventoryUnitDTO? unitResponse = null;
            AgreementParkingDTO? parkingDto = null;

            if (agreement.PropertyId.HasValue &&
                agreement.SectionId.HasValue &&
                agreement.UnitId.HasValue)
            {
                unitResponse = await _inventoryService.GetUnitDetails(
                    agreement.PropertyId.Value,
                    agreement.SectionId.Value,
                    agreement.UnitId.Value
                );

                if (unitResponse?.UnitParking != null)
                {
                    parkingDto = new AgreementParkingDTO
                    {
                        ParkingId = unitResponse.UnitParking.ParkingId,
                        ParkingType = unitResponse.UnitParking.ParkingType
                    };
                }
            }

            var dto = new AgreementDTO
            {
                // Agreement
                AgreementId = agreement.AgreementId,
                AgreementStatus = agreement.AgreementStatus,
                AgreementDate = agreement.AgreementDate,
                AgreementTime = agreement.AgreementTime,
                AgreementNumber = agreement.AgreementNumber,
                ChecklistStatus = agreement.ChecklistStatus,
                AgreementLocation = agreement.AgreementLocation,
                AgreementLocationId = agreement.AgreementLocationId,
                AssignedPOAId = agreement.AssignedPOAId,
                ApprovedBy = agreement.ApprovedBy,
                ApprovedDate = agreement.ApprovedDate,
                Remarks = agreement.Remarks,
                CreatedBy = agreement.CreatedBy,
                LastUpdatedBy = agreement.LastUpdatedBy,
                CreatedAt = agreement.CreatedAt,
                LastUpdatedDate = agreement.LastUpdatedDate,

                // Booking
                Booking = new AgreementBookingDTO
                {
                    BookingId = agreement.BookingId,
                    BookingDate = agreement.BookingDate,
                    AgreementValue = agreement.AgreementValue,
                    Rate = agreement.Rate,
                    AllotteeName = agreement.AllotteeName,
                    CoAllotteeName = agreement.CoAllotteeName,
                    Email = agreement.Email,
                    Phone = agreement.Phone,
                    Parking = parkingDto
                },
                // Unit
                Unit = new AgreementUnitDTO
                {
                    UnitId = unitResponse?.UnitId ?? agreement.UnitId,
                    FlatNo = unitResponse?.UnitNumber,
                    Floor = unitResponse?.FloorNumber,
                    FlatType = unitResponse?.UnitType
                },

                // Lists
                POAHoldersNames = agreement.POAHoldersNames,
                Checklists = agreement.Checklists
            .Select(x => new ChecklistDTO
            {
                ChecklistId = x.ChecklistId,
                Name = x.Name,
                ChecklistType = x.ChecklistType,
                IsCompleted = x.IsCompleted
            }).ToList()
            };
            return dto;
        }

        public async Task<List<POANamesDTO>> GetPOAAsync(long propertyId,CancellationToken ct = default)
        {
            var poaNames = await _agreementRepository.GetPOAAsync(propertyId);
            return _mapper.Map<List<POANamesDTO>>(poaNames);
        }

        public async Task<List<AgreementLocationDTO>> GetLocationAsync(long propertyId,CancellationToken ct = default)
        {
            var locations = await _agreementRepository.GetLocationAsync(propertyId);
            return _mapper.Map<List<AgreementLocationDTO>>(locations);
        }

        public async Task<List<ChecklistDTO>> GetChecklistDetailsAsync(long agreementId,CancellationToken ct = default)
        {
            var checklist = await _agreementRepository.GetChecklistDetailsAsync(agreementId);
            return _mapper.Map<List<ChecklistDTO>>(checklist);
        }

    }
}
