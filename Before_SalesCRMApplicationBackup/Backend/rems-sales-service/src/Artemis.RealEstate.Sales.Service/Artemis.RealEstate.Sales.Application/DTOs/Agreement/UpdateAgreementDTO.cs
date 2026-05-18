
namespace Artemis.RealEstate.Sales.Application.DTOs.Agreement
{
     public  class UpdateAgreementDTO
    {
        public long AgreementId { get; set; }
        public string? AgreementStatus { get; set; }
        public DateTime? AgreementDateTime { get; set; }
        public string? ApprovedBy { get; set; }
        public DateTime? ApprovedDate { get; set; }
        public string? Remarks { get; set; }
        public long? AgreementLocationId { get; set; }
        public long? AssignedPOAId { get; set; }
        public string LastUpdatedBy { get; set; }

         }
}
