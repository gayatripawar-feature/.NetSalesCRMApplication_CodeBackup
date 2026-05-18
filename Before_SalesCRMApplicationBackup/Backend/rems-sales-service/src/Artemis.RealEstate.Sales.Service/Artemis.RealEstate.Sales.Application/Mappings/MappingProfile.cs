using Artemis.RealEstate.Sales.Application.DTOs;
using Artemis.RealEstate.Sales.Application.DTOs.Agreement;
using Artemis.RealEstate.Sales.Application.DTOs.ChannelPartner;
using Artemis.RealEstate.Sales.Application.DTOs.Enquiries;
using Artemis.RealEstate.Sales.Application.DTOs.Leads;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;
using AutoMapper;

namespace Artemis.RealEstate.Sales.Application.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {

            CreateMap<CreateEnquiryDTO, Enquiry>();
            CreateMap<UpdateEnquiryDTO, Enquiry>();

            CreateMap<Enquiry, EnquiryDTO>();
            CreateMap<EnquiryEngagementDTO, EnquiryEngagement>();

            CreateMap<LeadEngagementDTO, LeadEngagement>();


            //CreateMap<EnquiryRequest, Enquiry>()
            //    .ForMember(dest => dest.EnquiryEnagagements,
            //           opt => opt.MapFrom(src => new List<EnquiryEngagement> { src.EnquiryEnagagement }));
            CreateMap<EnquiryEngagement, EnquiryEngagementDTO>();
            //CreateMap<Enquiry, EnquiryWithEngagementDetailsDTO>().ForMember(dest => dest.EnquiryEnagagements,
            //            opt => opt.MapFrom(src => src.EnquiryEnagagements));
            CreateMap<EnquiryEngagement, EnquiryEngagementDTO>();
            CreateMap<CreateEnquiryEngagementDTO, EnquiryEngagement>();
            CreateMap<LeadEngagementDetails, LeadEngagementDTO>();
            CreateMap<LeadWithEngagementDetails, LeadWithEngagementDetailsDTO>();
            CreateMap<LeadEngagement, LeadEngagementDTO>();
            CreateMap<EnquiryEngagementDetails, EnquiryEngagementDTO>();
            CreateMap<EnquiryWithEngagementDetails, EnquiryWithEngagementDetailsDTO>();
            CreateMap<EnquiryEngagementDetails, EnquiryEngagement>();
            CreateMap<CreateLeadDTO, Lead>();
            CreateMap<UpdateLeadDTO, Lead>();
            CreateMap<LeadAssignmentDTO, LeadEngagement>();
            CreateMap<UpdateLeadEngagementDTO, LeadEngagement>();
            CreateMap<ReactivationStatusDTO, LeadReactivation>();
            CreateMap<ReactivatedLeadDTO, LeadReactivation>();
            CreateMap<EnquiryReactivationRequestDTO, EnquiriesReactivation>();
            CreateMap<EnquiryReactivationStatusDTO, EnquiriesReactivation>();
            CreateMap<ChannelPartnerFirmDetails, ChannelPartnerFirmDTO>();
            CreateMap<CreateChannelPartnerFirmDTO, ChannelPartnerFirm>();
            CreateMap<UpdateChannelPartnerFirmDTO, ChannelPartnerFirm>();
            CreateMap<ChannelPartnerExecutiveDetails, ChannelPartnerExecutiveDTO>();
            CreateMap<CreateChannelPartnerExecutiveDTO, ChannelPartnerExecutive>();
            CreateMap<UpdateChannelPartnerExecutiveDTO, ChannelPartnerExecutive>();
            CreateMap<AgreementDTO, Agreement>();
            CreateMap<CreateAgreementDTO, Agreement>();
            CreateMap<UpdateAgreementDTO, Agreement>();
            CreateMap<UpdateAgreementChecklistDTO, AgreementChecklist>();
            CreateMap<UpdateAgreementChecklistRequestDTO, AgreementChecklist>();
            CreateMap<AgreementDetails, AgreementDTO>();
            CreateMap<AgreementPOANames, POANamesDTO>();
            CreateMap<AgreementLocationDetails, AgreementLocationDTO>();
            CreateMap<AgreementChecklistDetails, ChecklistDTO>();
            CreateMap<Booking, BookingDTO>();
            CreateMap<UnitDetails, UnitDTO>();
           








        }
    }
}
