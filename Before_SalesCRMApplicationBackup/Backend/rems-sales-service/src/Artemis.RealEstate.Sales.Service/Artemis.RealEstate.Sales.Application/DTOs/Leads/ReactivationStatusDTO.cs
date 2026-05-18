
namespace Artemis.RealEstate.Sales.Application.DTOs.Leads
{
    
    public class ReactivationStatusDTO
    {

        public long LeadId { get; set; }
       
        public long Id { get; set; }
        public string ActivationStatus { get; set; }

         public string? Remarks { get; set; }

        public string ApprovedBy { get; set; }
        public DateTime ApprovedDate { get; set; }

    }
}
