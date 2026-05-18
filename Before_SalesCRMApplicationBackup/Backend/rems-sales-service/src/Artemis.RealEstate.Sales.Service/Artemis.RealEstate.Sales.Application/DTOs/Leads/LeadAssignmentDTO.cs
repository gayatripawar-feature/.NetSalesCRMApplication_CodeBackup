namespace Artemis.RealEstate.Sales.Application.DTOs.Leads
{
    public class LeadAssignmentDTO
    {
        public string AssignedTo { get; set; }
        public string AssignedBy { get; set; }
        public long LeadId { get; set; }
    }
}
