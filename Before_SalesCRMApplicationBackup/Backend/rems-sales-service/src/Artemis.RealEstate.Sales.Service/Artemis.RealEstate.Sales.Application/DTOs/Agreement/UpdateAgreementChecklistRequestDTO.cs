

namespace Artemis.RealEstate.Sales.Application.DTOs.Agreement
{
    public class UpdateAgreementChecklistRequestDTO
    {
         public List<UpdateAgreementChecklistDTO> ChecklistItems { get; set; } = new();
    }
}
